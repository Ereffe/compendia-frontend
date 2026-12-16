import { useTranslations } from "next-intl";

import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { pageWindow } from "@/lib/pagination";

type PaginationControlsProps = Readonly<{
  currentPage: number;
  totalPages: number;
  hrefFor: (pageNumber: number) => string;
  label: string;
  className?: string;
}>;

export default function PaginationControls({ currentPage, totalPages, hrefFor, label, className }: PaginationControlsProps) {
  const t = useTranslations("common");
  const { start, end } = pageWindow(currentPage, totalPages);
  const pages = Array.from({ length: end - start + 1 }, (_, i) => start + i);
  const isFirst = currentPage === 0;
  const isLast = currentPage === totalPages - 1;

  return (
    <Pagination className={className} aria-label={label}>
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious
            label={t("previous")}
            href={isFirst ? undefined : hrefFor(currentPage)}
            className={isFirst ? "pointer-events-none opacity-50" : "cursor-pointer"}
          />
        </PaginationItem>

        {start > 0 ? (
          <PaginationItem>
            <PaginationLink href={hrefFor(1)}>1</PaginationLink>
          </PaginationItem>
        ) : null}
        {start > 1 ? (
          <PaginationItem>
            <PaginationEllipsis label={t("morePages")} />
          </PaginationItem>
        ) : null}

        {pages.map((page) => (
          <PaginationItem key={page}>
            <PaginationLink href={hrefFor(page + 1)} isActive={page === currentPage}>
              {page + 1}
            </PaginationLink>
          </PaginationItem>
        ))}

        {end < totalPages - 2 ? (
          <PaginationItem>
            <PaginationEllipsis label={t("morePages")} />
          </PaginationItem>
        ) : null}
        {end < totalPages - 1 ? (
          <PaginationItem>
            <PaginationLink href={hrefFor(totalPages)}>{totalPages}</PaginationLink>
          </PaginationItem>
        ) : null}

        <PaginationItem>
          <PaginationNext
            label={t("next")}
            href={isLast ? undefined : hrefFor(currentPage + 2)}
            className={isLast ? "pointer-events-none opacity-50" : "cursor-pointer"}
          />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
}
