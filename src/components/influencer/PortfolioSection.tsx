"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  replacePortfolioItemsAction,
  deletePortfolioItemAction,
} from "@/actions/influencer-actions";
import type { PortfolioItemDto } from "@/lib/influencer-api";

type EditablePortfolioItem = {
  id?: string;
  localId: string;
  platform: string;
  url: string;
  title: string;
  description: string;
};

function toEditablePortfolio(item: PortfolioItemDto): EditablePortfolioItem {
  return {
    id: item.id,
    localId: item.id || crypto.randomUUID(),
    platform: item.platform ?? "",
    url: item.url ?? "",
    title: item.title ?? "",
    description: item.description ?? "",
  };
}

function PortfolioSection({
  initialPortfolio,
  refresh,
}: {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  initialPortfolio: any[];
  refresh: () => Promise<void>;
}) {
  const [portfolio, setPortfolio] = useState<EditablePortfolioItem[]>([]);
  const [isSavingPortfolio, setIsSavingPortfolio] = useState(false);
  const [portfolioSaveStatus, setPortfolioSaveStatus] = useState<
    "idle" | "success" | "error"
  >("idle");

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPortfolio(initialPortfolio.map(toEditablePortfolio));
  }, [initialPortfolio]);

  const handleAddPortfolioItem = () => {
    setPortfolio((prev) => [
      ...prev,
      {
        localId: crypto.randomUUID(),
        platform: "",
        url: "",
        title: "",
        description: "",
      },
    ]);
  };

  const handleDeletePortfolioItem = async (item: EditablePortfolioItem) => {
    if (item.id) {
      try {
        await deletePortfolioItemAction(item.id);
        await refresh();
        toast.success("Portfolio item removed.");
      } catch (e) {
        toast.error(
          e instanceof Error ? e.message : "Failed to delete portfolio item.",
        );
      }
    } else {
      setPortfolio((prev) => prev.filter((i) => i.localId !== item.localId));
    }
  };

  const handleSavePortfolio = async () => {
    setIsSavingPortfolio(true);
    setPortfolioSaveStatus("idle");
    try {
      await replacePortfolioItemsAction({
        portfolio: portfolio
          .map((i) => ({
            platform: i.platform.trim(),
            url: i.url.trim(),
            ...(i.title.trim() && { title: i.title.trim() }),
            ...(i.description.trim() && { description: i.description.trim() }),
          }))
          .filter((i) => i.platform && i.url),
      });
      await refresh();
      setPortfolioSaveStatus("success");
      toast.success("Portfolio updates published.");
      setTimeout(() => setPortfolioSaveStatus("idle"), 3000);
    } catch (e) {
      setPortfolioSaveStatus("error");
      toast.error(e instanceof Error ? e.message : "Failed to save portfolio.");
    } finally {
      setIsSavingPortfolio(false);
    }
  };

  const updatePortfolioItem = (
    localId: string,
    field: keyof EditablePortfolioItem,
    value: string,
  ) => {
    setPortfolio((prev) =>
      prev.map((item) =>
        item.localId === localId ? { ...item, [field]: value } : item,
      ),
    );
  };

  return (
    <>
      <div className="rounded-[2.5rem] border border-border/60 bg-card/60 p-8 shadow-sm backdrop-blur-md transition-colors hover:border-primary/30">
        <div className="mb-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="space-y-1">
            <h2 className="text-2xl font-bold tracking-tight">
              Showcase Portfolio
            </h2>
            <p className="text-sm text-muted-foreground">
              Highlight your best campaigns to stand out to brands.
            </p>
          </div>
          <Button
            variant="outline"
            type="button"
            className="rounded-full h-11 px-6 shadow-sm border-primary/20 hover:border-primary/40 hover:bg-primary/5 transition-all text-sm font-bold"
            onClick={handleAddPortfolioItem}
          >
            <Plus className="mr-2 h-4 w-4 text-primary" /> Add Work Sample
          </Button>
        </div>

        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3">
          {portfolio.map((item) => (
            <div
              key={item.localId}
              className="group relative overflow-hidden rounded-[2.5rem] border border-border/50 bg-background/40 p-6 shadow-inner backdrop-blur-sm transition-all hover:border-primary/30 hover:shadow-2xl hover:bg-background/60"
            >
              <div className="absolute -top-10 -right-10 h-32 w-32 rounded-full bg-primary/5 blur-2xl group-hover:scale-150 transition-transform duration-700"></div>

              {/* Card header: index label + delete button */}
              <div className="relative z-10 flex items-center justify-between mb-5">
                <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-muted-foreground">
                  Work Sample
                </span>
                <Button
                  variant="ghost"
                  size="icon"
                  type="button"
                  className="h-8 w-8 rounded-full bg-destructive/10 text-destructive hover:bg-destructive hover:text-white shadow transition-all opacity-0 group-hover:opacity-100"
                  onClick={() => handleDeletePortfolioItem(item)}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>

              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-[10px] font-bold uppercase tracking-[0.15em] text-muted-foreground ml-1">
                      Platform
                    </Label>
                    <Input
                      className="rounded-xl h-11 bg-background/50 border-border/60 shadow-inner px-4 font-bold"
                      value={item.platform}
                      onChange={(e) =>
                        updatePortfolioItem(
                          item.localId,
                          "platform",
                          e.target.value,
                        )
                      }
                      placeholder="e.g. YouTube"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-bold uppercase tracking-[0.15em] text-muted-foreground ml-1">
                      Work Title
                    </Label>
                    <Input
                      className="rounded-xl h-11 bg-background/50 border-border/60 shadow-inner px-4 font-bold"
                      value={item.title}
                      onChange={(e) =>
                        updatePortfolioItem(
                          item.localId,
                          "title",
                          e.target.value,
                        )
                      }
                      placeholder="Project Name"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-[10px] font-bold uppercase tracking-[0.15em] text-muted-foreground ml-1">
                    About the Project
                  </Label>
                  <Textarea
                    className="rounded-2xl min-h-[100px] bg-background/50 border-border/60 shadow-inner p-4 text-sm resize-none"
                    value={item.description}
                    onChange={(e) =>
                      updatePortfolioItem(
                        item.localId,
                        "description",
                        e.target.value,
                      )
                    }
                    placeholder="Briefly describe what you did and the results..."
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-[10px] font-bold uppercase tracking-[0.15em] text-muted-foreground ml-1">
                    Link to Work
                  </Label>
                  <div className="relative">
                    <Input
                      className="rounded-xl h-11 bg-background/50 border-border/60 shadow-inner px-4 text-sm text-primary font-medium"
                      value={item.url}
                      onChange={(e) =>
                        updatePortfolioItem(item.localId, "url", e.target.value)
                      }
                      placeholder="https://watch.it/your-best-creative"
                    />
                  </div>
                </div>
              </div>
            </div>
          ))}

          {portfolio.length === 0 && (
            <div className="rounded-[3rem] border-2 border-dashed border-border/50 bg-muted/5 p-16 text-center md:col-span-2 group hover:border-primary/30 transition-all">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-card shadow-xl mb-6 group-hover:scale-110 transition-transform">
                <Plus className="h-10 w-10 text-muted-foreground/30" />
              </div>
              <h3 className="text-xl font-bold tracking-tight">
                Empty Portfolio
              </h3>
              <p className="mt-2 text-muted-foreground text-sm max-w-sm mx-auto">
                High-quality campaign proof increases your chances of securing
                premium deals by 40%.
              </p>
              <Button
                variant="link"
                type="button"
                className="mt-4 text-primary font-bold"
                onClick={handleAddPortfolioItem}
              >
                Add your first sample
              </Button>
            </div>
          )}
        </div>

        <div className="mt-12 flex flex-col sm:flex-row items-center justify-between gap-6 border-t border-border/40 pt-10">
          <div className="flex-1">
            {portfolioSaveStatus === "success" && (
              <div className="inline-flex items-center gap-2 rounded-xl bg-emerald-500/10 px-4 py-2 text-emerald-600 font-bold border border-emerald-500/20 shadow-sm animate-in fade-in slide-in-from-left-4">
                ✓ Portfolio published successfully
              </div>
            )}
            {portfolioSaveStatus === "error" && (
              <div className="inline-flex items-center gap-2 rounded-xl bg-destructive/10 px-4 py-2 text-destructive font-bold border border-destructive/20 shadow-sm animate-in fade-in slide-in-from-left-4">
                ✕ Failed to save portfolio
              </div>
            )}
          </div>
          <Button
            variant="secondary"
            type="button"
            className="w-full sm:w-auto rounded-xl font-bold text-sm h-11 px-8 shadow-lg transition-all hover:-translate-y-0.5 active:scale-95"
            onClick={handleSavePortfolio}
            disabled={isSavingPortfolio}
          >
            {isSavingPortfolio ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Publishing...
              </>
            ) : (
              "Publish Portfolio Updates"
            )}
          </Button>
        </div>
      </div>
    </>
  );
}

export default PortfolioSection;
