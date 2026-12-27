import { ReactNode } from "react";
import { Separator } from "../separator";
import { ThemeToggle } from "../theme-toggle";
import PageTitle from "../page-title";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "../breadcrumb";
import { NavUser } from "../nav-user";
import { Button } from "../button";
import Link from "next/link";
import { ArrowLeft, PackageCheck } from "lucide-react";
import { ReadMore } from "../readmore";
import WorkspaceImage from "@/app/(protected)/(main-nav)/workspaces/_components/WorkspaceImage";

export type BreadcrumbType = {
  title: string;
  href: string;
};

export type LayoutProps = {
  heading?: string;
  headingClassName?: string;
  workspaceImage?: string;
  showWorkspaceImage?: boolean;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
  backPath?: string;
  user: {
    name: string | null;
    email: string;
    image: string | null;
  };
  breadcrumbs: BreadcrumbType[];
};

export default function MainContainer({
  heading,
  headingClassName,
  description,
  workspaceImage,
  showWorkspaceImage,
  actions,
  breadcrumbs,
  backPath,
  user,
  children,
}: LayoutProps) {
  return (
    <div className="w-full h-screen bg-sidebar md:p-2 md:pl-0">
      <div className="w-full h-full bg-background flex flex-col md:shadow-sm md:rounded-2xl">
        <header className="w-full flex items-center justify-between px-2 md:py-3 md:px-8">
          <div>
            <Breadcrumb className="hidden md:block">
              <BreadcrumbList>
                {breadcrumbs.length > 1 &&
                  breadcrumbs.map((bc) => {
                    if (bc.title === breadcrumbs[breadcrumbs.length - 1].title)
                      return;
                    return (
                      <>
                        <BreadcrumbItem>
                          <BreadcrumbLink href={bc.href}>
                            {bc.title}
                          </BreadcrumbLink>
                        </BreadcrumbItem>
                        <BreadcrumbSeparator />
                      </>
                    );
                  })}
                <BreadcrumbItem>
                  <BreadcrumbPage>
                    {breadcrumbs[breadcrumbs.length - 1].title}
                  </BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
            {backPath ? (
              <div className="w-full h-full flex justify-center ml-2 md:hidden lg:px-2 items-center">
                <Button variant="secondary" asChild>
                  <Link href={backPath} className="">
                    <ArrowLeft /> Back
                  </Link>
                </Button>
              </div>
            ) : (
              <div className="w-full flex justify-start md:hidden items-center gap-1 px-2">
                <PackageCheck className="text-primary" size={28} />
                <h1 className="font-bold text-2xl text-primary">TaskFlow</h1>
              </div>
            )}
          </div>
          <div className="flex items-center">
            <ThemeToggle />
            <div className="md:hidden">
              <NavUser user={user} />
            </div>
          </div>
        </header>
        <Separator orientation="horizontal" className=" h-4" />
        <div className="w-full overflow-auto">
          <div className="w-full md:w-[98%] mx-auto p-6">
            <div className="flex items-center gap-4">
              {showWorkspaceImage && (
                <div className="w-[125] h-[100]">
                  <WorkspaceImage
                    size={100}
                    imageUrl={workspaceImage ?? null}
                  />
                </div>
              )}
              <div className="w-full">
                <div className="flex justify-between items-center">
                  {heading && (
                    <PageTitle className={headingClassName}>
                      {heading}
                    </PageTitle>
                  )}
                  {actions}
                </div>
                {description && (
                  <ReadMore text={description} amountOfWords={64} />
                )}
              </div>
            </div>
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
