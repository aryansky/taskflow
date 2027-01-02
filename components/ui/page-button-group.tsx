"use client";

import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";
import Link from "next/link";

type PageButtonGroupProps = {
  pageCount: number;
  url: string;
  currentPage: number;
};

function getPages(current: number, total: number): (number | "...")[] {
  if (total <= 10) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }

  // near the start
  if (current <= 4) {
    return [1, 2, 3, 4, 5, "...", total];
  }

  // near the end
  if (current >= total - 3) {
    return [1, "...", total - 4, total - 3, total - 2, total - 1, total];
  }

  // in the middle
  return [1, "...", current - 1, current, current + 1, "...", total];
}

export default function PageButtonGroup({ currentPage, pageCount, url }: PageButtonGroupProps) {
  return (
    <ButtonGroup>
      <ButtonGroup className="hidden sm:flex">
        {getPages(currentPage, pageCount).map((page, idx) => {
          if (page === "...") {
            return (
              <Button key={`gap-${idx}`} variant="outline" size="icon" disabled>
                …
              </Button>
            );
          }

          return page === currentPage ? (
            <Button key={page} variant="default" size="icon" aria-current="page">
              {page}
            </Button>
          ) : (
            <Button key={page} variant="outline" size="icon" asChild>
              <Link
                href={`${url}?page=${page}`}
                scroll={false}
                onClick={() => document.getElementById("page-top")?.scrollIntoView({ behavior: "smooth" })}
              >
                {page}
              </Link>
            </Button>
          );
        })}
      </ButtonGroup>
    </ButtonGroup>
  );
}
