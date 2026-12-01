import type { ReactNode } from "react";
import type { AdminUserFilter, AdminUserSort, getAdminUsers } from "@/lib/actions/admin";
import {
  ListNav,
  ListResults,
  ListToolbar,
  UrlEmptyList,
  UrlFilterPills,
  UrlPagination,
  UrlSearch,
  UrlSelectFilter,
} from "../list-controls";

export type UserColumn = { label: string; align?: "right" };

export const USER_FILTERS = [
  { key: "players", label: "Players" },
  { key: "staff", label: "Staff" },
  { key: "banned", label: "Banned" },
  { key: "held", label: "Held" },
] as const satisfies readonly { key: AdminUserFilter; label: string }[];

export const USER_SORTS = [
  { key: "oldest", label: "Oldest first" },
  { key: "balance", label: "Highest balance" },
  { key: "deposited", label: "Most deposited" },
  { key: "withdrawn", label: "Most withdrawn" },
] as const satisfies readonly { key: AdminUserSort; label: string }[];

export const USER_PAGE_SIZES = [5, 10, 20, 50, 100];

export function UsersBrowser({
  data,
  columns,
  showStaffFilter,
  narrowed,
  rows,
  cards,
}: {
  data: Awaited<ReturnType<typeof getAdminUsers>>;
  columns: UserColumn[];
  showStaffFilter: boolean;
  narrowed: boolean;
  rows: ReactNode;
  cards: ReactNode;
}) {
  const { counts, total, page, pageSize, pageCount } = data;
  const filters = USER_FILTERS
    .filter(({ key }) => key !== "staff" || showStaffFilter)
    .map(({ key, label }) => ({ key, label, count: counts[key] }));

  return (
    <ListNav>
      <ListToolbar
        search={
          <>
            <UrlSearch label="Search users" placeholder="Name, @handle, email, phone or ID" />
            <UrlSelectFilter param="sort" label="Sort users" allLabel="Newest first" options={[...USER_SORTS]} />
          </>
        }
        filters={
          <UrlFilterPills
            param="status"
            label="Filter users"
            options={[{ key: "", label: "All", count: counts.all }, ...filters]}
          />
        }
      />

      <ListResults>
        {total === 0 ? (
          <UrlEmptyList
            narrowed={narrowed}
            message={narrowed ? "No users match these filters." : "No users found."}
          />
        ) : (
          <>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:hidden">{cards}</div>

            <div className="hidden overflow-hidden rounded-[24px] border border-border/70 bg-card/80 xl:block">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border/60">
                      {columns.map((column) => (
                        <th
                          key={column.label}
                          className={`whitespace-nowrap px-3 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground first:pl-4 last:pr-4 ${
                            column.align === "right" ? "text-right" : "text-left"
                          }`}
                        >
                          {column.label}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>{rows}</tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </ListResults>

      {total > 0 && (
        <UrlPagination
          page={page}
          pageCount={pageCount}
          pageSize={pageSize}
          total={total}
          overall={narrowed ? counts.all : null}
          sizes={USER_PAGE_SIZES}
        />
      )}
    </ListNav>
  );
}
