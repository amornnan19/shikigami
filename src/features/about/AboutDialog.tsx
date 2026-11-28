import { useQuery } from "@tanstack/react-query";
import { openUrl } from "@tauri-apps/plugin-opener";
import { ExternalLink } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Seal } from "@/features/shikigami/Hitogata";
import { APP_INFO_KEY, getAppInfo, getThirdPartyNotices, NOTICES_KEY, REPO_URL } from "./api";

function Notices() {
  const notices = useQuery({
    queryKey: NOTICES_KEY,
    queryFn: getThirdPartyNotices,
    retry: false,
    staleTime: Number.POSITIVE_INFINITY,
  });
  if (notices.isError) {
    return (
      <p role="alert" className="text-sm text-destructive">
        Could not load the notices.
      </p>
    );
  }
  return (
    <section aria-label="Third-party notices">
      <pre className="max-h-64 overflow-auto rounded-md bg-muted p-3 font-mono text-xs break-words whitespace-pre-wrap">
        {notices.data ?? ""}
      </pre>
    </section>
  );
}

export function AboutDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [showNotices, setShowNotices] = useState(false);
  const [linkFailed, setLinkFailed] = useState(false);
  const info = useQuery({
    queryKey: APP_INFO_KEY,
    queryFn: getAppInfo,
    retry: false,
    staleTime: Number.POSITIVE_INFINITY,
    enabled: open,
  });

  async function openRepo() {
    try {
      await openUrl(REPO_URL);
      setLinkFailed(false);
    } catch {
      setLinkFailed(true);
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) {
          setShowNotices(false);
          setLinkFailed(false);
        }
        onOpenChange(next);
      }}
    >
      <DialogContent aria-describedby="about-description">
        <DialogHeader>
          <div className="flex items-center">
            <Seal className="size-8" />
            <span lang="ja" aria-hidden="true" className="ml-3 font-heading text-xl font-bold">
              式神
            </span>
            <DialogTitle className="ml-2">About Shikigami</DialogTitle>
          </div>
          <DialogDescription id="about-description">
            Coding shikigami on your Mac.
          </DialogDescription>
        </DialogHeader>
        <DialogBody>
          <p className="text-sm">
            Version{" "}
            <span data-testid="about-version" className="font-mono text-[13px]">
              {info.data?.version ?? ""}
            </span>
            {info.data && <span className="text-muted-foreground"> ({info.data.target})</span>}
          </p>
          <p className="text-sm">Licensed under PolyForm Noncommercial 1.0.0</p>
          <div className="flex flex-wrap items-center gap-2">
            <Button type="button" variant="outline" size="sm" onClick={openRepo}>
              <ExternalLink />
              View on GitHub
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              aria-expanded={showNotices}
              onClick={() => setShowNotices((shown) => !shown)}
            >
              Third-party notices
            </Button>
          </div>
          {linkFailed && (
            <p role="alert" className="text-sm text-muted-foreground">
              Could not open the browser. Go to {REPO_URL}
            </p>
          )}
          {showNotices && <Notices />}
        </DialogBody>
      </DialogContent>
    </Dialog>
  );
}
