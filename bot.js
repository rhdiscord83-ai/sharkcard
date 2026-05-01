// ─────────────────────────────────────────────────────────
//  ANARCHY OSINT — Telegram Bot
//  Stack : Node.js + Telegraf v4
//  npm install telegraf dotenv
// ─────────────────────────────────────────────────────────

require('dotenv').config();
const { Telegraf, Markup } = require('telegraf');

const BOT_TOKEN   = process.env.BOT_TOKEN;   // Ton token @BotFather
const WEBAPP_URL  = process.env.WEBAPP_URL;  // URL de ta mini app hébergée

if (!BOT_TOKEN || !WEBAPP_URL) {
  console.error('[ERROR] BOT_TOKEN ou WEBAPP_URL manquant dans .env');
  process.exit(1);
}

const bot = new Telegraf(BOT_TOKEN);

// ─── /start ───────────────────────────────────────────────
bot.start(async (ctx) => {
  const user = ctx.from;
  const name = user.first_name || 'Agent';

  await ctx.replyWithPhoto(
    { url: 'https://i.imgur.com/XXXXXXX.png' }, // Remplace par l'URL de ton logo
    {
      caption:
        `*ANARCHY OSINT*\n\n` +
        `Bienvenue, *${name}*.\n` +
        `Accède à notre boutique sécurisée, gère ton solde et consulte tes commandes directement depuis l'app.\n\n` +
        `_Toutes les transactions sont chiffrées._`,
      parse_mode: 'Markdown',
      ...Markup.inlineKeyboard([
        [Markup.button.webApp('  Ouvrir la boutique', WEBAPP_URL)],
        [
          Markup.button.callback('Mon solde', 'solde'),
          Markup.button.callback('Support', 'support'),
        ],
      ]),
    }
  );
});

// ─── /help ────────────────────────────────────────────────
bot.help((ctx) => {
  ctx.reply(
    '*Commandes disponibles :*\n\n' +
    '/start — Ouvre le menu principal\n' +
    '/shop — Lance la boutique directement\n' +
    '/solde — Consulte ton solde\n' +
    '/achats — Historique de commandes\n' +
    '/support — Contacter le support\n',
    { parse_mode: 'Markdown' }
  );
});

// ─── /shop ────────────────────────────────────────────────
bot.command('shop', (ctx) => {
  ctx.reply('Accède à la boutique :', {
    ...Markup.inlineKeyboard([
      [Markup.button.webApp('Ouvrir le Shop', WEBAPP_URL + '?page=shop')],
    ]),
  });
});

// ─── /solde ───────────────────────────────────────────────
bot.command('solde', (ctx) => {
  // Ici tu feras une vraie requête DB
  ctx.reply(
    '*Votre solde actuel :*\n\n`€ 247.50`\n\n_Gérez votre portefeuille depuis la boutique._',
    {
      parse_mode: 'Markdown',
      ...Markup.inlineKeyboard([
        [Markup.button.webApp('Créditer le solde', WEBAPP_URL + '?page=solde')],
      ]),
    }
  );
});

// ─── /achats ──────────────────────────────────────────────
bot.command('achats', (ctx) => {
  ctx.reply('Consultez votre historique complet :', {
    ...Markup.inlineKeyboard([
      [Markup.button.webApp('Mes achats', WEBAPP_URL + '?page=achats')],
    ]),
  });
});

// ─── /support ─────────────────────────────────────────────
bot.command('support', (ctx) => {
  ctx.reply(
    '*Support Anarchy OSINT*\n\nRéponse sous 24h. Pour les urgences, passez par la mini app.',
    {
      parse_mode: 'Markdown',
      ...Markup.inlineKeyboard([
        [Markup.button.webApp('Ouvrir le support', WEBAPP_URL + '?page=support')],
        [Markup.button.url('Canal annonces', 'https://t.me/VOTRE_CANAL')],
      ]),
    }
  );
});

// ─── Callbacks boutons inline ─────────────────────────────
bot.action('solde', async (ctx) => {
  await ctx.answerCbQuery();
  ctx.reply('Solde : *€247.50*\nCréditer via la boutique.', {
    parse_mode: 'Markdown',
    ...Markup.inlineKeyboard([
      [Markup.button.webApp('Créditer', WEBAPP_URL + '?page=solde')],
    ]),
  });
});

bot.action('support', async (ctx) => {
  await ctx.answerCbQuery();
  ctx.reply('Ouvrez un ticket depuis la boutique :', {
    ...Markup.inlineKeyboard([
      [Markup.button.webApp('Support', WEBAPP_URL + '?page=support')],
    ]),
  });
});

// ─── Données reçues depuis la WebApp (sendData) ───────────
bot.on('web_app_data', async (ctx) => {
  const raw  = ctx.webAppData.data.text();
  let payload;

  try {
    payload = JSON.parse(raw);
  } catch {
    return ctx.reply('Données invalides.');
  }

  if (payload.action === 'buy') {
    await ctx.reply(
      `*Commande reçue*\n\nProduit : \`${payload.product}\`\nMontant : \`${payload.price}\`\n\n_Traitement en cours..._`,
      { parse_mode: 'Markdown' }
    );
    // → Ici tu ajoutes la logique : DB, débit solde, livraison, etc.
  }

  if (payload.action === 'support') {
    await ctx.reply(
      `*Nouveau ticket support*\n\nDe : @${ctx.from.username || ctx.from.id}\n\n_"${payload.message}"_`,
      { parse_mode: 'Markdown' }
    );
    // → Transférer au canal admin si besoin
    // bot.telegram.sendMessage(ADMIN_CHAT_ID, ...)
  }
});

// ─── Lancement ────────────────────────────────────────────
bot.launch().then(() => {
  console.log('[Anarchy OSINT] Bot en ligne.');
});

process.once('SIGINT',  () => bot.stop('SIGINT'));
process.once('SIGTERM', () => bot.stop('SIGTERM'));