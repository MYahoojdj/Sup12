import type { DepositFilter, getAdminDepositsPage } from "@/lib/actions/admin";
import { PaymentMethodLogo, paymentMethodLabel } from "@/components/payment-method-logo";
import {
  ForceCompleteDepositButton,
  CancelDepositButton,
  DepositClassificationToggle,
} from "../deposits/deposit-actions";
import { UserIdentity } from "../user-identity";
import {
  ListNav,
  ListResults,
  ListToolbar,
  UrlEmptyList,
  UrlFilterPills,
  UrlPagination,
  UrlSearch,
} from "../list-controls";
import { LIST_PAGE_SIZES } from "../list-params";
import {
  CARD,
  CARD_GRID,
  DateCell,
  PanelNote,
  TABLE_CARD,
  TD,
  TH,
  TR,
  fmtDateTime,
} from "../table-parts";
import { DepositProofBrowser, DepositProofThumbnail } from "./deposit-proof-button";
import { SyncStatusButton } from "./sync-status-button";

type DepositsPage = Awaited<ReturnType<typeof getAdminDepositsPage>>;
type DepositRow = DepositsPage["rows"][number];

const STATUS_COLORS: Record<string, string> = {
  pending: "bg-yellow-500/20 text-yellow-400",
  confirmed: "bg-green-500/20 text-green-400",
  cancelled: "bg-red-500/20 text-red-400",
  failed: "bg-red-500/20 text-red-400",
};

/** Gateways that settle themselves — there is nothing here for an admin to approve. */
const AUTO_SETTLED = new Set(["solidpay"]);

const isAuto = (d: DepositRow) => AUTO_SETTLED.has(d.gateway ?? "");

function money(value: string) {
  return Number(value).toLocaleString("en-PK", { maximumFractionDigits: 2 });
}

function StatusChip({ status }: { status: string }) {
  return (
    <span
      className={`whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] font-semibold capitalize ${
        STATUS_COLORS[status] ?? "bg-secondary text-muted-foreground"
      }`}
    >
      {status}
    </span>
  );
}

function isPromotionPayment(metadata: unknown) {
  return !!metadata
    && typeof metadata === "object"
    && !Array.isArray(metadata)
    && (metadata as Record<string, unknown>).payment_class === "promotion";
}

function PaymentStatus({ d }: { d: DepositRow }) {
  const promotion = isPromotionPayment(d.metadata);
  return (
    <div className="flex flex-wrap items-center gap-1">
      <StatusChip status={d.status} />
      {d.status === "confirmed" && (
        <span className={`whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] font-semibold ${
          promotion ? "bg-violet-500/15 text-violet-300" : "bg-sky-500/15 text-sky-300"
        }`}>
          {promotion ? "Promotion / fake" : "Actual"}
        </span>
      )}
    </div>
  );
}

/** Which of our accounts the player paid into. */
function PayTo({ d }: { d: DepositRow }) {
  const label = paymentMethodLabel(d.gateway);
  return (
    <div className="flex min-w-0 items-center gap-2">
      {d.gateway && <PaymentMethodLogo gateway={d.gateway} label={label} size={24} />}
      <div className="min-w-0 leading-tight">
        <p className="truncate text-[13px]" title={d.account_label ?? undefined}>
          {d.account_label ?? "—"}
        </p>
        {d.gateway && <p className="text-[11px] text-muted-foreground">{label}</p>}
      </div>
    </div>
  );
}

function Proof({ d }: { d: DepositRow }) {
  return isAuto(d) ? (
    <span className="text-[11px] text-muted-foreground">Gateway</span>
  ) : (
    <DepositProofThumbnail depositId={d.id} />
  );
}

/** Approve / reject a manual deposit, or re-check a stuck gateway one. Nothing once settled. */
function Actions({
  d,
  inCard = false,
  showClassificationToggle = false,
}: {
  d: DepositRow;
  inCard?: boolean;
  showClassificationToggle?: boolean;
}) {
  if (d.status === "confirmed" && showClassificationToggle) {
    return (
      <DepositClassificationToggle
        depositId={d.id}
        initialClassification={isPromotionPayment(d.metadata) ? "promotion" : "actual"}
      />
    );
  }
  if (d.status !== "pending") return null;
  return isAuto(d) ? (
    <SyncStatusButton id={d.id} kind="deposit" compact={!inCard} />
  ) : (
    <>
      <ForceCompleteDepositButton depositId={d.id} />
      <CancelDepositButton depositId={d.id} />
    </>
  );
}

function DepositCard({ d, showClassificationToggle }: { d: DepositRow; showClassificationToggle: boolean }) {
  return (
    <article className={CARD}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <UserIdentity user={{ ...d, id: d.user_id }} size={32} showEmail={false} />
        </div>
        <span className="shrink-0 text-right font-mono text-base font-bold">
          {money(d.amount)}
          <span className="ml-1 text-[10px] font-normal text-muted-foreground">{d.currency}</span>
        </span>
      </div>

      <div className="mt-2.5 flex items-center justify-between gap-3 rounded-xl border border-border/50 bg-background/40 px-3 py-2">
        <PayTo d={d} />
        <PaymentStatus d={d} />
      </div>

      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
        <span className="text-[11px] text-muted-foreground">{fmtDateTime(d.created_at)}</span>
        <div className="flex flex-wrap items-center justify-end gap-1.5">
          <Proof d={d} />
          <Actions d={d} inCard showClassificationToggle={showClassificationToggle} />
        </div>
      </div>
    </article>
  );
}

function ConfirmedPaymentSummary({ counts }: { counts: DepositsPage["counts"] }) {
  const items = [
    { label: "Total confirmed payments", value: counts.confirmedAmounts.total, color: "text-foreground" },
    { label: "Actual payments", value: counts.confirmedAmounts.actual, color: "text-green-400" },
    { label: "Promotion / fake payments", value: counts.confirmedAmounts.promotion, color: "text-violet-300" },
  ];

  return (
    <div className="grid gap-2 sm:grid-cols-3">
      {items.map((item) => (
        <div key={item.label} className="rounded-xl border border-border/60 bg-card/60 px-3 py-2.5">
          <p className="text-[11px] text-muted-foreground">{item.label}</p>
          <p className={`mt-0.5 font-mono text-lg font-bold tabular-nums ${item.color}`}>
            PKR {item.value.toLocaleString("en-PK", { maximumFractionDigits: 2 })}
          </p>
        </div>
      ))}
    </div>
  );
}

export function DepositsPanel({
  data,
  narrowed,
  status,
}: {
  data: DepositsPage;
  narrowed: boolean;
  status?: DepositFilter;
}) {
  const { rows, counts } = data;
  const proofDeposits = rows.map((d) => ({
    id: d.id,
    username: d.username,
    display_name: d.display_name,
    amount: d.amount,
    currency: d.currency,
    status: d.status,
    proof_url: d.proof_url,
    metadata: d.metadata,
    gateway: d.gateway,
  }));

  return (
    <ListNav>
      <PanelNote>
        Manual deposits need a screenshot check before you approve or reject. Gateway deposits
        settle themselves — sync one only if a confirmation looks stuck. In Confirmed, toggle
        promotion/player-generated deposits to Promotion / fake so they stay out of actual revenue.
      </PanelNote>

      {status === "confirmed" && <ConfirmedPaymentSummary counts={counts} />}

      <ListToolbar
        search={<UrlSearch label="Search deposits" placeholder="Player, phone, TID, reference or amount" />}
        filters={(
          <div className="flex flex-col gap-2 xl:flex-row xl:items-center">
            <UrlFilterPills
              param="status"
              label="Filter deposits"
              options={[
                { key: "", label: "All", count: counts.all },
                { key: "pending", label: "Pending", count: counts.pending },
                { key: "confirmed", label: "Confirmed", count: counts.confirmed },
                { key: "declined", label: "Declined", count: counts.declined },
              ]}
            />
            {status === "confirmed" && (
              <UrlFilterPills
                param="classification"
                label="Filter confirmed payment classification"
                options={[
                  { key: "", label: "Total", count: counts.confirmed },
                  { key: "actual", label: "Actual", count: counts.actualConfirmed },
                  { key: "promotion", label: "Promotion / fake", count: counts.promotionConfirmed },
                ]}
              />
            )}
          </div>
        )}
      />

      <DepositProofBrowser deposits={proofDeposits}>
        <ListResults>
          {rows.length === 0 ? (
            <UrlEmptyList
              narrowed={narrowed}
              message={narrowed ? "No deposits match these filters." : "No deposits yet."}
            />
          ) : (
            <>
              {/* Phones and tablets: cards, two across once there's room. */}
              <div className={CARD_GRID}>
                {rows.map((d) => (
                  <DepositCard key={d.id} d={d} showClassificationToggle={status === "confirmed"} />
                ))}
              </div>

              {/* Wide screens: the table. */}
              <div className={TABLE_CARD}>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border/60">
                        <th className={`${TH} text-left`}>User</th>
                        <th className={`${TH} text-right`}>Amount</th>
                        <th className={`${TH} text-left`}>Pay to</th>
                        <th className={`${TH} text-left`}>Status</th>
                        <th className={`${TH} text-left`}>Proof</th>
                        <th className={`${TH} text-left`}>Date</th>
                        <th className={`${TH} text-right`}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map((d) => (
                        <tr key={d.id} className={TR}>
                          <td className={TD}>
                            <div className="max-w-[220px]">
                              <UserIdentity user={{ ...d, id: d.user_id }} size={28} />
                            </div>
                          </td>
                          <td className={`${TD} whitespace-nowrap text-right font-mono font-semibold`}>
                            {money(d.amount)}
                            <span className="ml-1 text-[10px] font-normal text-muted-foreground">{d.currency}</span>
                          </td>
                          <td className={TD}>
                            <div className="max-w-[180px]">
                              <PayTo d={d} />
                            </div>
                          </td>
                          <td className={TD}>
                            <PaymentStatus d={d} />
                          </td>
                          <td className={TD}>
                            <Proof d={d} />
                          </td>
                          <td className={TD}>
                            <DateCell value={d.created_at} />
                          </td>
                          <td className={TD}>
                            <div className="flex items-center justify-end gap-1.5">
                              <Actions d={d} showClassificationToggle={status === "confirmed"} />
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </ListResults>
      </DepositProofBrowser>

      {rows.length > 0 && (
        <UrlPagination
          page={data.page}
          pageCount={data.totalPages}
          pageSize={data.pageSize}
          total={data.total}
          overall={narrowed ? counts.all : null}
          sizes={LIST_PAGE_SIZES}
        />
      )}
    </ListNav>
  );
}
