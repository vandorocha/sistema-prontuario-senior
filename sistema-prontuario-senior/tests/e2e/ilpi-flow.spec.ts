import { expect, test } from '@playwright/test';
import type { Locator, Page } from '@playwright/test';

const CLINIC_NAME = 'Residencial Sênior Jardim das Oliveiras';

const RESIDENT_NAMES = [
  'Helena Vasconcelos da Silva',
  'Antônio Carlos Nogueira',
  'Tereza Cristina Almeida',
  'Sebastião Pereira dos Santos',
  'Nair Aparecida de Oliveira',
  'Geraldo Magela Ribeiro',
];

const STORAGE = {
  RESIDENTS: 'sps_demo_residents_v1',
  RECORDS: 'sps_demo_records_v1',
};

interface StoredRecord {
  id: string;
  residentId: string;
  recordDate: string;
  diapersUsed: number;
  intercurrences?: string;
  isAmendment: boolean;
  parentRecordId?: string;
  authorName: string;
  generalState: string;
}

// ---------- Helpers ----------

async function enterDemo(page: Page, staffId = 'staff-demo-01') {
  await page.goto('/login');
  await page.locator('#demo-profile').selectOption(staffId);
  await page.getByRole('button', { name: 'Entrar em Modo Demonstração' }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
  await expect(page.locator('article').first()).toBeVisible();
}

function statCard(page: Page, label: string): Locator {
  return page
    .getByText(label, { exact: true })
    .locator('xpath=ancestor::div[contains(@class,"rounded-2xl")][1]');
}

async function statValue(page: Page, label: string): Promise<Locator> {
  return statCard(page, label).locator('p.text-2xl');
}

async function readRecords(page: Page): Promise<StoredRecord[]> {
  return page.evaluate(
    (key) => JSON.parse(localStorage.getItem(key) || '[]'),
    STORAGE.RECORDS
  );
}

test.beforeEach(async ({ page }) => {
  // Evita dependência de rede externa (fotos do Unsplash) durante os testes.
  await page.route(/images\.unsplash\.com/, (route) => route.abort());
});

// ---------- Landing Page ----------

test.describe('Landing Page (/)', () => {
  test('exibe a clínica, não expõe residentes e leva à Área da Equipe', async ({ page }) => {
    await page.goto('/');

    await expect(page.getByRole('heading', { level: 1 })).toHaveText(CLINIC_NAME);

    const body = page.locator('body');
    for (const name of RESIDENT_NAMES) {
      await expect(body).not.toContainText(name);
    }

    await page.getByRole('link', { name: 'Área da Equipe' }).click();
    await expect(page).toHaveURL(/\/login$/);
    await expect(page.getByRole('heading', { name: 'Acesso da Equipe Clínica' })).toBeVisible();
  });
});

// ---------- Login & Modo Demonstração ----------

test.describe('Login & Modo Demonstração (/login)', () => {
  test('desabilita credenciais sem .env e entra no modo demonstração', async ({ page }) => {
    await page.goto('/login');

    await expect(page.getByRole('button', { name: 'Entrar com Credenciais' })).toBeDisabled();
    await expect(page.getByText('Variáveis do Supabase não configuradas')).toBeVisible();

    await page.locator('#demo-profile').selectOption('staff-demo-02');
    await page.getByRole('button', { name: 'Entrar em Modo Demonstração' }).click();

    await expect(page).toHaveURL(/\/dashboard$/);
    await expect(page.getByText('Modo Demonstração ativo')).toBeVisible();
    await expect(page.locator('header').getByText('Lucas Ferreira')).toBeVisible();
  });

  test('rotas protegidas redirecionam para /login sem sessão', async ({ page }) => {
    await page.goto('/dashboard');
    await expect(page).toHaveURL(/\/login$/);
  });
});

// ---------- Ronda Diária & Cadastro ----------

test.describe('Ronda Diária & Cadastro (/dashboard)', () => {
  test('exibe os 4 indicadores, filtra, busca e cadastra residente', async ({ page }) => {
    await enterDemo(page);

    await expect(await statValue(page, 'Total de Residentes')).toHaveText('6');
    await expect(await statValue(page, 'Pendentes Hoje')).toHaveText('3');
    await expect(await statValue(page, 'Registrados Hoje')).toHaveText('3');
    await expect(await statValue(page, 'Fraldas Utilizadas Hoje')).toHaveText('4');

    const cards = page.locator('article');
    await expect(cards).toHaveCount(6);

    // Filtros
    await page.getByRole('button', { name: /^Pendentes \(3\)/ }).click();
    await expect(cards).toHaveCount(3);
    for (const card of await cards.all()) {
      await expect(card).toContainText('Pendente');
    }

    await page.getByRole('button', { name: /^Concluídos \(3\)/ }).click();
    await expect(cards).toHaveCount(3);
    for (const card of await cards.all()) {
      await expect(card).toContainText('Registrado');
    }

    await page.getByRole('button', { name: /^Todos \(6\)/ }).click();
    await expect(cards).toHaveCount(6);

    // Busca por nome
    const search = page.getByPlaceholder('Buscar por nome do residente ou quarto...');
    await search.fill('helena');
    await expect(cards).toHaveCount(1);
    await expect(cards.first()).toContainText('Helena Vasconcelos da Silva');

    await search.fill('Quarto 04');
    await expect(cards).toHaveCount(2);

    await search.fill('inexistente xyz');
    await expect(page.getByText('Nenhum residente encontrado')).toBeVisible();
    await search.fill('');
    await expect(cards).toHaveCount(6);

    // Cadastro via modal
    await page.getByRole('button', { name: 'Novo Residente' }).click();
    const modal = page.getByRole('dialog', { name: 'Cadastrar Novo Residente' });
    await expect(modal).toBeVisible();

    await modal.locator('#res-name').fill('Joaquim Teste Playwright');
    await modal.locator('#res-birth').fill('1941-02-15');
    await modal.locator('#res-room').fill('Quarto 09 • Leito B');
    await modal.locator('#res-dep').selectOption('Grau III');
    await modal.locator('#res-contact').fill('Ana Teste (Filha)');
    await modal.locator('#res-phone').fill('(16) 99999-0000');
    await modal.locator('#res-alerts').fill('ALERGIA: Teste E2E.');
    await modal.getByRole('button', { name: 'Cadastrar Residente' }).click();

    await expect(modal).toBeHidden();
    await expect(cards).toHaveCount(7);
    await expect(await statValue(page, 'Total de Residentes')).toHaveText('7');
    await expect(await statValue(page, 'Pendentes Hoje')).toHaveText('4');

    const newCard = cards.filter({ hasText: 'Joaquim Teste Playwright' });
    await expect(newCard).toContainText('Pendente');
    await expect(newCard).toContainText('Grau III');
    await expect(newCard).toContainText('ALERGIA: Teste E2E.');
  });
});

// ---------- Registro Rápido & Adendo Auditável ----------

test.describe('Registro Rápido & Adendo Auditável (/dashboard/registrar/:id)', () => {
  test('registra, avança para o próximo pendente e grava adendo sem alterar o original', async ({ page }) => {
    await enterDemo(page);

    await page.getByRole('link', { name: /Iniciar Ronda \(3 pendentes\)/ }).click();
    await expect(page).toHaveURL(/\/dashboard\/registrar\/res-004$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Sebastião Pereira dos Santos');

    // Indicadores clínicos
    await page.getByRole('button', { name: 'Agitado', exact: true }).click();
    await page.getByRole('button', { name: 'Recusou', exact: true }).click();
    await page.getByRole('button', { name: 'Baixa', exact: true }).click();
    await page.getByRole('button', { name: 'Banho no leito', exact: true }).click();

    const increase = page.getByRole('button', { name: 'Aumentar quantidade de fraldas' });
    const decrease = page.getByRole('button', { name: 'Diminuir quantidade de fraldas' });
    const counter = increase.locator('xpath=preceding-sibling::span[1]');
    await expect(counter).toHaveText('0');
    await decrease.click(); // não deve ficar negativo
    await expect(counter).toHaveText('0');
    await increase.click();
    await increase.click();
    await increase.click();
    await decrease.click();
    await expect(counter).toHaveText('2');

    const originalNote = 'Registro E2E original: recusou o almoço, PA 130x85.';
    await page.locator('#intercurrences').fill(originalNote);

    await page.getByRole('button', { name: 'Salvar e Ir para Próximo Pendente' }).click();
    await expect(page).toHaveURL(/\/dashboard\/registrar\/res-005$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Nair Aparecida de Oliveira');
    // Formulário reiniciado para o próximo residente
    await expect(page.locator('#intercurrences')).toHaveValue('');
    await expect(counter).toHaveText('0');

    const recordsAfterSave = await readRecords(page);
    const original = recordsAfterSave.find(
      (r) => r.residentId === 'res-004' && r.intercurrences === originalNote
    );
    expect(original).toBeDefined();
    expect(original).toMatchObject({
      generalState: 'Agitado',
      diapersUsed: 2,
      isAmendment: false,
      authorName: 'Enf.ª Carla Mendes',
    });
    const originalSnapshot = JSON.stringify(original);

    // Histórico do residente → Adicionar Adendo
    await page.goto('/dashboard/registrar/res-004');
    const history = page.locator('section', { hasText: 'Últimos Registros deste Residente' });
    const originalEntry = history.locator('xpath=./div/div').filter({ hasText: originalNote });
    await expect(originalEntry).toHaveCount(1);
    await originalEntry.getByRole('button', { name: 'Adicionar Adendo' }).click();

    await expect(page).toHaveURL(new RegExp(`adendo=${original!.id}`));
    const banner = page.getByText('Modo Adendo / Retificação Auditável').locator('xpath=ancestor::div[contains(@class,"rounded-2xl")][1]');
    await expect(banner).toBeVisible();
    await expect(banner).toHaveClass(/bg-amber-50/);
    await expect(banner).toContainText('O registro original permanece intacto');
    await expect(page.getByRole('button', { name: 'Salvar e Ir para Próximo Pendente' })).toHaveCount(0);

    // Campos pré-carregados do registro original
    await expect(counter).toHaveText('2');
    await expect(page.locator('#intercurrences')).toHaveAttribute('required', '');

    const amendmentNote = 'Adendo E2E: aceitou lanche da tarde após nova oferta.';
    await page.locator('#intercurrences').fill(amendmentNote);
    await page.getByRole('button', { name: 'Registrar Adendo Oficial' }).click();
    await expect(page).toHaveURL(/\/dashboard$/);

    // Registro original intocado + adendo vinculado
    const recordsAfterAmend = await readRecords(page);
    const originalAfter = recordsAfterAmend.find((r) => r.id === original!.id);
    expect(JSON.stringify(originalAfter)).toBe(originalSnapshot);

    const amendment = recordsAfterAmend.find((r) => r.intercurrences === amendmentNote);
    expect(amendment).toMatchObject({
      residentId: 'res-004',
      isAmendment: true,
      parentRecordId: original!.id,
      recordDate: original!.recordDate,
    });

    await page.goto('/dashboard/registrar/res-004');
    await expect(history.getByText(`"${originalNote}"`)).toBeVisible();
    const amendmentEntry = history.locator('xpath=./div/div').filter({ hasText: amendmentNote });
    await expect(amendmentEntry).toContainText('Adendo');
    await expect(amendmentEntry.getByRole('button', { name: 'Adicionar Adendo' })).toHaveCount(0);
  });
});

// ---------- Histórico & Relatório PDF ----------

test.describe('Histórico & Relatório PDF (/dashboard/historico)', () => {
  test('troca residente, calcula fraldas do mês e oculta .no-print na impressão', async ({ page }) => {
    await enterDemo(page);
    await page.getByRole('link', { name: 'Histórico & Relatório PDF' }).click();
    await expect(page).toHaveURL(/\/dashboard\/historico/);

    const residentSelect = page.locator('#report-resident');
    await expect(residentSelect).toHaveValue('res-001');

    const month = await page.locator('#report-month').inputValue();
    const records = await readRecords(page);

    const expectedFor = (residentId: string) => {
      const monthRecords = records.filter(
        (r) => r.residentId === residentId && r.recordDate.startsWith(month)
      );
      return {
        count: monthRecords.length,
        diapers: monthRecords
          .filter((r) => !r.isAmendment)
          .reduce((sum, r) => sum + r.diapersUsed, 0),
        diapersWithAmendments: monthRecords.reduce((sum, r) => sum + r.diapersUsed, 0),
      };
    };

    const consumption = page
      .getByText('Consumo Total de Fraldas')
      .locator('xpath=following-sibling::strong[1]');
    const evolutions = page
      .getByText('Total de Evoluções no Mês')
      .locator('xpath=following-sibling::strong[1]');

    // Residente com adendo (res-004): adendos não devem somar no consumo
    await residentSelect.selectOption('res-004');
    await expect(page).toHaveURL(/residente=res-004/);
    const report = page.locator('main');
    await expect(report.getByText('Sebastião Pereira dos Santos', { exact: true })).toBeVisible();

    const exp004 = expectedFor('res-004');
    await expect(consumption).toHaveText(`${exp004.diapers} unid.`);
    await expect(evolutions).toHaveText(String(exp004.count));
    if (exp004.diapersWithAmendments !== exp004.diapers) {
      await expect(consumption).not.toHaveText(`${exp004.diapersWithAmendments} unid.`);
    }

    // Troca para outro residente
    await residentSelect.selectOption('res-002');
    await expect(report.getByText('Antônio Carlos Nogueira', { exact: true })).toBeVisible();
    const exp002 = expectedFor('res-002');
    await expect(consumption).toHaveText(`${exp002.diapers} unid.`);
    await expect(evolutions).toHaveText(String(exp002.count));

    // Emulação de impressão: elementos .no-print ocultos, relatório visível
    const noPrint = page.locator('.no-print');
    expect(await noPrint.count()).toBeGreaterThan(0);
    await expect(page.getByRole('button', { name: 'Imprimir / Salvar PDF A4' })).toBeVisible();

    await page.emulateMedia({ media: 'print' });
    for (const el of await noPrint.all()) {
      await expect(el).toBeHidden();
    }
    await expect(page.getByRole('button', { name: 'Imprimir / Salvar PDF A4' })).toBeHidden();
    await expect(page.getByText('Modo Demonstração ativo')).toBeHidden();
    await expect(page.getByText('Prontuário Individual Mensal')).toBeVisible();
    await expect(consumption).toBeVisible();

    await page.emulateMedia({ media: 'screen' });
    await expect(page.getByRole('button', { name: 'Imprimir / Salvar PDF A4' })).toBeVisible();
  });
});

// ---------- Barra Demo ----------

test.describe('Barra Demo', () => {
  test('alterna profissional ativo e reseta dados da demonstração', async ({ page }) => {
    await enterDemo(page, 'staff-demo-01');
    const header = page.locator('header');
    await expect(header.getByText('Enf.ª Carla Mendes')).toBeVisible();

    const switcher = page.locator('#demo-user-switch');
    await switcher.selectOption('staff-demo-02');
    await expect(header.getByText('Lucas Ferreira')).toBeVisible();
    await expect(header.getByText('Enf.ª Carla Mendes')).toHaveCount(0);

    // Profissional alternado assina o registro
    await page.goto('/dashboard/registrar/res-006');
    await expect(page.getByText('Assinatura eletrônica:')).toContainText('Lucas Ferreira');
    await page.getByRole('button', { name: 'Salvar e Ir para Próximo Pendente' }).click();
    await expect(page).toHaveURL(/\/dashboard\/registrar\/res-004$/);
    await page.goto('/dashboard');
    await expect(await statValue(page, 'Registrados Hoje')).toHaveText('4');

    // Altera estado: cadastra residente
    await page.getByRole('button', { name: 'Novo Residente' }).click();
    const modal = page.getByRole('dialog');
    await modal.locator('#res-name').fill('Residente Temporário Reset');
    await modal.locator('#res-birth').fill('1945-05-05');
    await modal.locator('#res-room').fill('Quarto 10');
    await modal.locator('#res-contact').fill('Contato Teste');
    await modal.locator('#res-phone').fill('(16) 90000-0000');
    await modal.getByRole('button', { name: 'Cadastrar Residente' }).click();
    await expect(await statValue(page, 'Total de Residentes')).toHaveText('7');

    // Reset
    await page.getByRole('button', { name: 'Resetar Demo' }).click();
    await page.waitForLoadState('load');

    await expect(await statValue(page, 'Total de Residentes')).toHaveText('6');
    await expect(await statValue(page, 'Pendentes Hoje')).toHaveText('3');
    await expect(await statValue(page, 'Registrados Hoje')).toHaveText('3');
    await expect(await statValue(page, 'Fraldas Utilizadas Hoje')).toHaveText('4');
    await expect(page.getByText('Residente Temporário Reset')).toHaveCount(0);
    // Sessão demo preservada com o profissional selecionado
    await expect(switcher).toHaveValue('staff-demo-02');
  });
});
