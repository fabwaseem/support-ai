"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { api } from "@/lib/api";
import {
  Eye,
  FileText,
  Loader2,
  Plus,
  RefreshCw,
  Trash2,
  Upload,
} from "@/lib/icons";
import type {
  KnowledgeDocument,
  KnowledgeDocumentContent,
} from "@/types";

const ACCEPT =
  ".pdf,.txt,.docx,.csv,.json,application/pdf,text/plain,text/csv,application/csv,application/json,text/json,application/vnd.openxmlformats-officedocument.wordprocessingml.document";

type PresignResponse = {
  uploadUrl: string;
  storageKey: string;
  mimeType: string;
  fileName: string;
};

function statusVariant(
  status: KnowledgeDocument["status"],
): "default" | "secondary" | "destructive" | "outline" {
  if (status === "ready") return "default";
  if (status === "failed") return "destructive";
  if (status === "indexing") return "secondary";
  return "outline";
}

function formatBytes(chars: number) {
  if (chars < 1000) return `${chars} chars`;
  return `${(chars / 1000).toFixed(1)}k chars`;
}

export function KnowledgeManager({ widgetId }: { widgetId: string }) {
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [previewId, setPreviewId] = useState<string | null>(null);
  const [textOpen, setTextOpen] = useState(false);
  const [textTitle, setTextTitle] = useState("");
  const [textBody, setTextBody] = useState("");
  const [uploading, setUploading] = useState(false);

  const docsQuery = useQuery<KnowledgeDocument[]>({
    queryKey: ["knowledge", widgetId],
    queryFn: async () =>
      (await api.get<KnowledgeDocument[]>(`/v1/widgets/${widgetId}/knowledge`))
        .data,
  });

  const previewQuery = useQuery<KnowledgeDocumentContent>({
    queryKey: ["knowledge", widgetId, previewId, "content"],
    queryFn: async () =>
      (
        await api.get<KnowledgeDocumentContent>(
          `/v1/widgets/${widgetId}/knowledge/${previewId}/content`,
        )
      ).data,
    enabled: Boolean(previewId),
  });

  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: ["knowledge", widgetId] });

  const removeMany = useMutation({
    mutationFn: async (ids: string[]) => {
      await Promise.all(
        ids.map((id) =>
          api.delete(`/v1/widgets/${widgetId}/knowledge/${id}`),
        ),
      );
    },
    onSuccess: async () => {
      setSelected(new Set());
      await invalidate();
      toast.success("Documents removed");
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "Delete failed");
    },
  });

  const reindex = useMutation({
    mutationFn: async (docId: string) => {
      const { data } = await api.post<KnowledgeDocument>(
        `/v1/widgets/${widgetId}/knowledge/${docId}/reindex`,
      );
      return data;
    },
    onSuccess: async () => {
      await invalidate();
      toast.success("Re-indexed");
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "Re-index failed");
    },
  });

  const addText = useMutation({
    mutationFn: async () => {
      const { data } = await api.post<KnowledgeDocument>(
        `/v1/widgets/${widgetId}/knowledge/text`,
        { title: textTitle.trim(), content: textBody.trim() },
      );
      return data;
    },
    onSuccess: async () => {
      setTextOpen(false);
      setTextTitle("");
      setTextBody("");
      await invalidate();
      toast.success("Text added to knowledge base");
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "Could not add text");
    },
  });

  const uploadFiles = useCallback(
    async (files: FileList | File[]) => {
      const list = Array.from(files);
      if (list.length === 0) return;

      setUploading(true);
      try {
        for (const file of list) {
          const { data: presign } = await api.post<PresignResponse>(
            `/v1/widgets/${widgetId}/knowledge/presign`,
            {
              fileName: file.name,
              mimeType: file.type || "application/octet-stream",
              fileSize: file.size,
            },
          );

          await fetch(presign.uploadUrl, {
            method: "PUT",
            headers: { "Content-Type": presign.mimeType },
            body: file,
          });

          await api.post(`/v1/widgets/${widgetId}/knowledge/upload`, {
            storageKey: presign.storageKey,
            fileName: presign.fileName,
            mimeType: presign.mimeType,
            title: file.name.replace(/\.[^.]+$/, ""),
          });
        }
        await invalidate();
        toast.success(
          list.length === 1 ? "Document indexed" : `${list.length} documents indexed`,
        );
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : "Upload failed",
        );
      } finally {
        setUploading(false);
        if (fileInputRef.current) fileInputRef.current.value = "";
      }
    },
    [widgetId, queryClient],
  );

  const docs = docsQuery.data ?? [];
  const allSelected = docs.length > 0 && selected.size === docs.length;

  const previewDoc = useMemo(
    () => docs.find((d) => d.id === previewId) ?? null,
    [docs, previewId],
  );

  function toggleAll() {
    if (allSelected) {
      setSelected(new Set());
    } else {
      setSelected(new Set(docs.map((d) => d.id)));
    }
  }

  function toggleOne(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <input
          ref={fileInputRef}
          type="file"
          accept={ACCEPT}
          multiple
          className="hidden"
          onChange={(e) => {
            if (e.target.files) void uploadFiles(e.target.files);
          }}
        />
        <Button
          type="button"
          variant="outline"
          disabled={uploading}
          onClick={() => fileInputRef.current?.click()}
        >
          {uploading ? (
            <Loader2 className="mr-2 size-4 animate-spin" />
          ) : (
            <Upload className="mr-2 size-4" />
          )}
          Upload documents
        </Button>

        <Dialog open={textOpen} onOpenChange={setTextOpen}>
          <DialogTrigger
            render={
              <Button type="button" variant="outline">
                <Plus className="mr-2 size-4" />
                Add text
              </Button>
            }
          />
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>Add custom text</DialogTitle>
              <DialogDescription>
                Policies, FAQs, product notes, or any reference the bot should
                use when answering.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-3">
              <div className="space-y-1.5">
                <Label htmlFor="kb-title">Title</Label>
                <Input
                  id="kb-title"
                  value={textTitle}
                  onChange={(e) => setTextTitle(e.target.value)}
                  placeholder="Return policy"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="kb-body">Content</Label>
                <Textarea
                  id="kb-body"
                  rows={10}
                  value={textBody}
                  onChange={(e) => setTextBody(e.target.value)}
                  placeholder="Paste or write content…"
                  className="font-mono text-xs"
                />
              </div>
            </div>
            <DialogFooter>
              <DialogClose render={<Button variant="outline">Cancel</Button>} />
              <Button
                type="button"
                disabled={
                  addText.isPending ||
                  textTitle.trim().length < 1 ||
                  textBody.trim().length < 20
                }
                onClick={() => addText.mutate()}
              >
                {addText.isPending ? (
                  <Loader2 className="mr-2 size-4 animate-spin" />
                ) : null}
                Save & index
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Button
          type="button"
          variant="ghost"
          onClick={() => void docsQuery.refetch()}
          disabled={docsQuery.isFetching}
        >
          <RefreshCw
            className={`mr-2 size-4 ${docsQuery.isFetching ? "animate-spin" : ""}`}
          />
          Refresh
        </Button>

        {selected.size > 0 ? (
          <Button
            type="button"
            variant="destructive"
            disabled={removeMany.isPending}
            onClick={() => removeMany.mutate([...selected])}
          >
            <Trash2 className="mr-2 size-4" />
            Delete ({selected.size})
          </Button>
        ) : null}
      </div>

      <p className="text-muted-foreground text-xs">
        Supported: PDF, DOCX, TXT, CSV, JSON · Max 15 MB per file · Up to 50 documents per
        widget. Indexed content powers RAG answers in chat.
      </p>

      {docsQuery.isLoading ? (
        <div className="space-y-2">
          <Skeleton className="h-14 w-full" />
          <Skeleton className="h-14 w-full" />
        </div>
      ) : docs.length === 0 ? (
        <Card
          className="border-dashed p-8 text-center"
          onDragOver={(e) => {
            e.preventDefault();
            e.dataTransfer.dropEffect = "copy";
          }}
          onDrop={(e) => {
            e.preventDefault();
            if (e.dataTransfer.files.length) void uploadFiles(e.dataTransfer.files);
          }}
        >
          <FileText className="text-muted-foreground mx-auto mb-3 size-8" />
          <p className="text-foreground text-sm font-medium">
            No knowledge documents yet
          </p>
          <p className="text-muted-foreground mt-1 text-xs">
            Upload files or add text snippets. Drag and drop files here.
          </p>
        </Card>
      ) : (
        <div className="overflow-hidden rounded-md border">
          <div className="bg-muted/40 text-muted-foreground grid grid-cols-[auto_1fr_auto_auto_auto] items-center gap-3 border-b px-3 py-2 text-xs font-medium">
            <input
              type="checkbox"
              checked={allSelected}
              onChange={toggleAll}
              aria-label="Select all"
            />
            <span>Document</span>
            <span>Status</span>
            <span>Size</span>
            <span className="text-right">Actions</span>
          </div>
          <ul className="divide-y">
            {docs.map((doc) => (
              <li
                key={doc.id}
                className="hover:bg-muted/30 grid grid-cols-[auto_1fr_auto_auto_auto] items-center gap-3 px-3 py-3 transition-colors"
              >
                <input
                  type="checkbox"
                  checked={selected.has(doc.id)}
                  onChange={() => toggleOne(doc.id)}
                  aria-label={`Select ${doc.title}`}
                />
                <div className="min-w-0">
                  <div className="text-foreground truncate text-sm font-medium">
                    {doc.title}
                  </div>
                  <div className="text-muted-foreground mt-0.5 flex flex-wrap items-center gap-2 text-xs">
                    <span>
                      {doc.sourceType === "upload"
                        ? doc.fileName ?? "File"
                        : "Custom text"}
                    </span>
                    {doc.chunkCount > 0 ? (
                      <span>{doc.chunkCount} chunks</span>
                    ) : null}
                  </div>
                  {doc.errorMessage ? (
                    <p className="text-destructive mt-1 text-xs">
                      {doc.errorMessage}
                    </p>
                  ) : null}
                </div>
                <Badge variant={statusVariant(doc.status)}>{doc.status}</Badge>
                <span className="text-muted-foreground text-xs whitespace-nowrap">
                  {formatBytes(doc.fullTextLength)}
                </span>
                <div className="flex justify-end gap-1">
                  <Button
                    type="button"
                    size="icon-sm"
                    variant="ghost"
                    onClick={() => setPreviewId(doc.id)}
                    title="Preview"
                  >
                    <Eye className="size-4" />
                  </Button>
                  <Button
                    type="button"
                    size="icon-sm"
                    variant="ghost"
                    disabled={reindex.isPending}
                    onClick={() => reindex.mutate(doc.id)}
                    title="Re-index"
                  >
                    <RefreshCw className="size-4" />
                  </Button>
                  <Button
                    type="button"
                    size="icon-sm"
                    variant="ghost"
                    onClick={() => removeMany.mutate([doc.id])}
                    title="Delete"
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      <Sheet open={Boolean(previewId)} onOpenChange={(open) => !open && setPreviewId(null)}>
        <SheetContent side="right" className="w-full sm:max-w-xl">
          <SheetHeader>
            <SheetTitle>{previewDoc?.title ?? "Preview"}</SheetTitle>
            <SheetDescription>
              {previewDoc
                ? `${previewDoc.sourceType} · ${previewDoc.status} · ${formatBytes(previewDoc.fullTextLength)}`
                : "Loading…"}
            </SheetDescription>
          </SheetHeader>
          <ScrollArea className="mt-4 h-[calc(100vh-8rem)] pr-4">
            {previewQuery.isLoading ? (
              <div className="space-y-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-3/4" />
              </div>
            ) : (
              <pre className="text-foreground font-mono text-xs leading-relaxed whitespace-pre-wrap">
                {previewQuery.data?.content ?? previewDoc?.contentPreview ?? ""}
              </pre>
            )}
          </ScrollArea>
        </SheetContent>
      </Sheet>
    </div>
  );
}
