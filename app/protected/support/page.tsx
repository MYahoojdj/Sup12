import { ChevronRight, Mail, MessageCircle, Phone, Send } from "lucide-react";
import { ProtectedFinanceProvider } from "@/components/protected/finance-drawer-provider";
import { getSupportContacts } from "@/lib/actions/platform-settings";
import { supportChannelLink, type SupportChannel } from "@/lib/support-contacts";
import {
  MIN_DEPOSIT,
  MAX_DEPOSIT,
  MIN_WITHDRAWAL,
  MAX_WITHDRAWAL,
  MIN_BET,
  MAX_BET,
  WITHDRAW_MIN_TOTAL_DEPOSIT,
  fmtPkr,
} from "@/lib/finance-limits";
import { FAQItem } from "./faq-item";
import { NeonFooter, PageSign } from "@/components/ui/neon-strip";

/** Display order and look of each channel. Admins fill the values in under Settings. */
const CHANNELS: { key: SupportChannel; icon: typeof Mail; title: string }[] = [
  { key: "whatsapp", icon: MessageCircle, title: "WhatsApp" },
  { key: "telegram", icon: Send, title: "Telegram" },
  { key: "phone", icon: Phone, title: "Phone" },
  { key: "email", icon: Mail, title: "Email" },
];

/**
 * Every number here comes from lib/finance-limits so the answers can't drift
 * away from what the deposit, withdrawal and bet handlers actually enforce.
 */
const FAQ_ITEMS = [
  {
    q: "How do I deposit?",
    a: `Tap Deposit, pick JazzCash or Easypaisa, and choose an amount between PKR ${fmtPkr(MIN_DEPOSIT)} and PKR ${fmtPkr(MAX_DEPOSIT)}. You'll be taken to a secure payment page to finish the transfer, and your balance updates automatically once the payment clears. If you're asked to upload a payment screenshot instead, your wallet is credited after our team verifies it.`,
  },
  {
    q: "My deposit hasn't arrived — what should I do?",
    a: "Deposits normally credit within a few minutes of the payment clearing. If it's been longer, contact support with the amount and your transaction ID (TID) and we'll trace it. Please don't send a second payment for the same deposit.",
  },
  {
    q: "Why can't I withdraw yet?",
    a: `Withdrawals unlock once your deposits total PKR ${fmtPkr(WITHDRAW_MIN_TOTAL_DEPOSIT)} across the lifetime of your account. The Withdraw screen shows how much is left before they open up.`,
  },
  {
    q: "How do I withdraw my winnings?",
    a: `Tap Withdraw, choose JazzCash or Easypaisa, then enter your account number and the account holder's name exactly as it's registered on that wallet. A mismatched name is the most common reason a payout is rejected. Each request can be between PKR ${fmtPkr(MIN_WITHDRAWAL)} and PKR ${fmtPkr(MAX_WITHDRAWAL)}.`,
  },
  {
    q: "How long do withdrawals take?",
    a: "Payouts are sent automatically and usually land in your wallet within a few minutes. If a request needs a manual check it can take up to 24 hours. If a payout fails, the amount goes straight back to your balance.",
  },
  {
    q: "What are the betting limits?",
    a: `Every game takes bets from PKR ${fmtPkr(MIN_BET)} up to PKR ${fmtPkr(MAX_BET)} per round.`,
  },
  {
    q: "How are game results generated?",
    a: "Each round is generated from a server seed, a client seed and a round number. The seed's hash is recorded alongside the result at the moment the round is settled, so any round can be reproduced from our records afterwards. Send support a round ID if you'd like a result looked up.",
  },
  {
    q: "What games can I play?",
    a: "The Home screen lists everything that's live right now — Aviator, Mines, Dice 3D, Dragon Tower, Plinko, Keno, Limbo, Hi-Lo, Coin Flip, Andar Bahar and Dragon vs Tiger. New games are added regularly.",
  },
];

export default async function SupportPage() {
  const contacts = await getSupportContacts();
  // Only channels an admin has filled in are shown.
  const channels = CHANNELS.filter(({ key }) => contacts[key]).map((c) => ({
    ...c,
    ...supportChannelLink(c.key, contacts[c.key]),
  }));

  return (
    <ProtectedFinanceProvider>
      <main className="min-h-[100dvh] bg-bp-bg font-sans text-bp-text">
        <div className="mx-auto flex w-full max-w-[480px] flex-col gap-[18px] px-4 pt-[max(16px,env(safe-area-inset-top))]">
          <PageSign eyebrow="HELP CENTER" title="SUPPORT" subtitle="We're here to help you 24/7." />

          {channels.length > 0 && (
            <section className="rounded-2xl border border-bp-magenta/30 bg-bp-panel p-3">
              <div className="mb-3 flex items-center gap-2">
                <span className="h-px w-4 bg-bp-magenta" aria-hidden="true" />
                <h2 className="font-sans text-[11px] font-bold uppercase tracking-[0.2em] text-bp-muted">Contact us</h2>
              </div>
              <div className="grid gap-2">
                {channels.map(({ key, icon: Icon, title, display, href }, index) => (
                  <a
                    key={key}
                    href={href}
                    {...(href.startsWith("https://") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    className={`flex min-h-11 w-full items-center gap-3 rounded-xl px-3 py-2.5 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bp-magenta ${index === 0 ? "neon-amber-primary" : "border border-bp-magenta/35 bg-bp-raised text-bp-text hover:border-bp-magenta/70"}`}
                  >
                    <Icon className={`h-4 w-4 shrink-0 ${index === 0 ? "text-bp-on-accent" : "text-bp-accent"}`} aria-hidden="true" />
                    <div className="min-w-0 flex-1">
                      <p className={`text-sm font-bold ${index === 0 ? "text-bp-on-accent" : "text-bp-text"}`}>{title}</p>
                      <p className={`mt-0.5 truncate text-xs font-medium ${index === 0 ? "text-bp-on-accent/70" : "text-bp-muted"}`}>{display}</p>
                    </div>
                    <ChevronRight className={`h-4 w-4 shrink-0 ${index === 0 ? "text-bp-on-accent/60" : "text-bp-muted"}`} aria-hidden="true" />
                  </a>
                ))}
              </div>
            </section>
          )}

          <section id="faq" className="scroll-mt-4">
            <div className="mb-3 flex items-center gap-2">
              <span className="h-px w-4 bg-bp-magenta" aria-hidden="true" />
              <h2 className="font-sans text-[11px] font-bold uppercase tracking-[0.2em] text-bp-muted">FAQ</h2>
            </div>
            <div className="space-y-2">
              {FAQ_ITEMS.map((item) => (
                <FAQItem key={item.q} q={item.q} a={item.a} />
              ))}
            </div>
          </section>

          <NeonFooter />
        </div>
      </main>
    </ProtectedFinanceProvider>
  );
}
