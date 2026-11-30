import { ArrowRight } from "lucide-react";
import { STATUS_META } from "../../lib/meta";
import { hasChanges, statusOf } from "../../lib/model";
import type { ArchElement } from "../../lib/types";
import { useT } from "../../i18n";
import { useStore } from "../../store";

/**
 * Tudo que muda, em árvore, com o change de cada item (do sistema ao arquivo): dá para ler o plano
 * sem abrir caixa nenhuma. Quem não muda mas tem algo mudando dentro aparece só como título do grupo.
 */
export function ChangeTree({ roots }: { roots: ArchElement[] }) {
  const items = roots.filter(hasChanges);
  if (!items.length) return null;
  return (
    <ul className="overflow-hidden rounded-xl border border-line bg-[#121824]">
      {items.map((el, i) => (
        <Branch key={el.id} el={el} depth={0} first={!i} />
      ))}
    </ul>
  );
}

function Branch({ el, depth, first }: { el: ArchElement; depth: number; first: boolean }) {
  const goto = useStore((s) => s.goto);
  const t = useT();
  const st = statusOf(el);
  const kids = (el.children ?? []).filter(hasChanges);
  const text = el.change?.trim() || (st !== "unchanged" ? el.description?.trim() || t(`status.${st}`) : null);
  return (
    <>
      <li className={first ? "" : "border-t border-line"}>
        <button
          type="button"
          onClick={() => goto(el.id)}
          className="group flex w-full cursor-pointer items-start gap-2.5 py-2 pr-3 text-left text-[13px] transition hover:bg-hover"
          style={{ paddingLeft: 12 + depth * 16 }}
        >
          <span
            className="mt-[7px] size-2 shrink-0 rounded-full"
            style={{ background: STATUS_META[st].stroke }}
            title={t(`status.${st}`)}
          />
          <span className="min-w-0 flex-1">
            <span className="flex min-w-0 items-baseline gap-1.5">
              <span className={`shrink-0 font-medium ${st === "unchanged" ? "text-muted" : "text-fg"} ${st === "removed" ? "line-through" : ""}`}>
                {el.name}
              </span>
              {el.path && <span className="truncate font-mono text-[11px] text-subtle">{el.path}</span>}
            </span>
            {text && (
              <span className={`block text-[12.5px] leading-snug ${el.change ? "text-fg-2" : "text-muted"}`}>{text}</span>
            )}
          </span>
          <ArrowRight size={14} className="mt-1 shrink-0 text-subtle opacity-0 transition group-hover:translate-x-0.5 group-hover:text-fg group-hover:opacity-100" />
        </button>
      </li>
      {kids.map((c) => (
        <Branch key={c.id} el={c} depth={depth + 1} first={false} />
      ))}
    </>
  );
}
