"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, FlaskConical, Activity, Pill, FileText } from "lucide-react";
import { TopBar } from "@/components/layout/TopBar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

interface StructuredInput {
  // Vitals
  systolicBp?: string;
  diastolicBp?: string;
  heartRate?: string;
  tempC?: string;
  spo2?: string;
  urineOutput?: string;
  // Labs
  wbc?: string;
  hgb?: string;
  platelets?: string;
  crp?: string;
  urineProtein?: string;
  // Meds (free-text list)
  medications?: string;
}

type Stage = "antepartum" | "intrapartum" | "postpartum_early" | "postpartum_late" | "other";
type DeliveryMode = "vaginal" | "cesarean" | "unknown";

export default function NewCasePage() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [noteText, setNoteText] = useState("");
  const [noteType, setNoteType] = useState<string>("progress");
  const [stage, setStage] = useState<Stage>("postpartum_early");
  const [daysPostpartum, setDaysPostpartum] = useState<string>("");
  const [deliveryMode, setDeliveryMode] = useState<DeliveryMode>("vaginal");
  const [structured, setStructured] = useState<StructuredInput>({});
  const [isBreastfeeding, setIsBreastfeeding] = useState<boolean>(false);

  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<"idle" | "extracting" | "analyzing" | "saving">("idle");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteText.trim()) {
      setError("Please enter a clinical note before submitting.");
      return;
    }

    setError(null);
    startTransition(async () => {
      try {
        setStatus("extracting");

        const response = await fetch("/api/ai/extract", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            noteText,
            noteType,
            stage,
            daysPostpartum: daysPostpartum ? parseInt(daysPostpartum) : null,
            deliveryMode,
            structuredInputs: structured,
            isBreastfeeding,
          }),
        });

        if (!response.ok) {
          const err = await response.json().catch(() => ({ error: "Extraction failed" }));
          throw new Error(err.error ?? "Extraction failed");
        }

        const { caseId } = await response.json();
        setStatus("idle");
        router.push(`/cases/${caseId}`);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Something went wrong");
        setStatus("idle");
      }
    });
  };

  const isSubmitting = isPending || status !== "idle";

  return (
    <div className="flex flex-col min-h-screen">
      <TopBar
        title="New case review"
        subtitle="Submit clinical note + structured data"
        actions={
          <Button
            onClick={handleSubmit}
            disabled={isSubmitting || !noteText.trim()}
            size="sm"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                {status === "extracting"
                  ? "Extracting…"
                  : status === "analyzing"
                  ? "Analysing…"
                  : "Saving…"}
              </>
            ) : (
              "Run review"
            )}
          </Button>
        }
      />

      <div className="flex-1 overflow-auto">
        <div className="max-w-5xl mx-auto px-5 py-6">
          {error && (
            <div className="mb-4 p-3 rounded-sm bg-red-50 border border-red-200 text-red-700 text-sm">
              {error}
            </div>
          )}

          <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
            {/* Left: note input */}
            <div className="space-y-5">
              {/* Note type + case context */}
              <div className="p-4 rounded-sm border border-materna-border bg-card space-y-4">
                <h2 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Case context
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="space-y-1.5">
                    <Label>Stage</Label>
                    <Select value={stage} onValueChange={(v) => setStage(v as Stage)}>
                      <SelectTrigger className="text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="antepartum">Antepartum</SelectItem>
                        <SelectItem value="intrapartum">Intrapartum</SelectItem>
                        <SelectItem value="postpartum_early">Postpartum (early)</SelectItem>
                        <SelectItem value="postpartum_late">Postpartum (late)</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="daysPostpartum">POD / days PP</Label>
                    <Input
                      id="daysPostpartum"
                      type="number"
                      min="0"
                      max="365"
                      value={daysPostpartum}
                      onChange={(e) => setDaysPostpartum(e.target.value)}
                      placeholder="e.g. 5"
                      className="text-xs"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label>Delivery mode</Label>
                    <Select value={deliveryMode} onValueChange={(v) => setDeliveryMode(v as DeliveryMode)}>
                      <SelectTrigger className="text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="vaginal">Vaginal</SelectItem>
                        <SelectItem value="cesarean">Caesarean</SelectItem>
                        <SelectItem value="unknown">Unknown</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1.5">
                    <Label>Note type</Label>
                    <Select value={noteType} onValueChange={setNoteType}>
                      <SelectTrigger className="text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="progress">Progress note</SelectItem>
                        <SelectItem value="admission">Admission</SelectItem>
                        <SelectItem value="discharge_summary">Discharge summary</SelectItem>
                        <SelectItem value="nursing">Nursing note</SelectItem>
                        <SelectItem value="consultation">Consultation</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="breastfeeding"
                    checked={isBreastfeeding}
                    onChange={(e) => setIsBreastfeeding(e.target.checked)}
                    className="rounded-sm"
                  />
                  <Label htmlFor="breastfeeding" className="cursor-pointer">
                    Patient is breastfeeding
                  </Label>
                </div>
              </div>

              {/* Clinical note */}
              <div className="p-4 rounded-sm border border-materna-border bg-card space-y-3">
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-muted-foreground" />
                  <h2 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Clinical note
                  </h2>
                </div>
                <Textarea
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  placeholder="Paste or type the clinical note here. Include relevant history, vitals mentioned in the note, symptoms, examination findings, assessment, and plan. The AI will extract structured entities for review."
                  className="min-h-[280px] note-text resize-none"
                  aria-label="Clinical note text"
                />
                <p className="text-xs text-muted-foreground">
                  {noteText.split(/\s+/).filter(Boolean).length} words
                </p>
              </div>
            </div>

            {/* Right: structured inputs */}
            <div className="space-y-4">
              <div className="p-4 rounded-sm border border-materna-border bg-card">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-3">
                  Structured data (optional)
                </p>
                <p className="text-xs text-muted-foreground mb-4 leading-relaxed">
                  Add recent readings to improve analysis accuracy. Values entered here supplement the clinical note.
                </p>

                <Tabs defaultValue="vitals">
                  <TabsList className="mb-3">
                    <TabsTrigger value="vitals">
                      <Activity className="h-3 w-3 mr-1" />
                      Vitals
                    </TabsTrigger>
                    <TabsTrigger value="labs">
                      <FlaskConical className="h-3 w-3 mr-1" />
                      Labs
                    </TabsTrigger>
                    <TabsTrigger value="meds">
                      <Pill className="h-3 w-3 mr-1" />
                      Meds
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="vitals" className="space-y-3">
                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1">
                        <Label className="text-[10px]">Systolic BP</Label>
                        <Input
                          placeholder="mmHg"
                          value={structured.systolicBp ?? ""}
                          onChange={(e) => setStructured((s) => ({ ...s, systolicBp: e.target.value }))}
                          className="text-xs h-8"
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-[10px]">Diastolic BP</Label>
                        <Input
                          placeholder="mmHg"
                          value={structured.diastolicBp ?? ""}
                          onChange={(e) => setStructured((s) => ({ ...s, diastolicBp: e.target.value }))}
                          className="text-xs h-8"
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-[10px]">Heart rate</Label>
                        <Input
                          placeholder="bpm"
                          value={structured.heartRate ?? ""}
                          onChange={(e) => setStructured((s) => ({ ...s, heartRate: e.target.value }))}
                          className="text-xs h-8"
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-[10px]">Temp (°C)</Label>
                        <Input
                          placeholder="°C"
                          value={structured.tempC ?? ""}
                          onChange={(e) => setStructured((s) => ({ ...s, tempC: e.target.value }))}
                          className="text-xs h-8"
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-[10px]">SpO₂</Label>
                        <Input
                          placeholder="%"
                          value={structured.spo2 ?? ""}
                          onChange={(e) => setStructured((s) => ({ ...s, spo2: e.target.value }))}
                          className="text-xs h-8"
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-[10px]">Urine output (mL)</Label>
                        <Input
                          placeholder="mL/h"
                          value={structured.urineOutput ?? ""}
                          onChange={(e) => setStructured((s) => ({ ...s, urineOutput: e.target.value }))}
                          className="text-xs h-8"
                        />
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="labs" className="space-y-3">
                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1">
                        <Label className="text-[10px]">WBC (×10⁹/L)</Label>
                        <Input
                          placeholder=""
                          value={structured.wbc ?? ""}
                          onChange={(e) => setStructured((s) => ({ ...s, wbc: e.target.value }))}
                          className="text-xs h-8"
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-[10px]">Hgb (g/dL)</Label>
                        <Input
                          placeholder=""
                          value={structured.hgb ?? ""}
                          onChange={(e) => setStructured((s) => ({ ...s, hgb: e.target.value }))}
                          className="text-xs h-8"
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-[10px]">Platelets (×10⁹/L)</Label>
                        <Input
                          placeholder=""
                          value={structured.platelets ?? ""}
                          onChange={(e) => setStructured((s) => ({ ...s, platelets: e.target.value }))}
                          className="text-xs h-8"
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-[10px]">CRP (mg/L)</Label>
                        <Input
                          placeholder=""
                          value={structured.crp ?? ""}
                          onChange={(e) => setStructured((s) => ({ ...s, crp: e.target.value }))}
                          className="text-xs h-8"
                        />
                      </div>
                      <div className="space-y-1 col-span-2">
                        <Label className="text-[10px]">Urine protein</Label>
                        <Select
                          value={structured.urineProtein ?? ""}
                          onValueChange={(v) => setStructured((s) => ({ ...s, urineProtein: v }))}
                        >
                          <SelectTrigger className="text-xs h-8">
                            <SelectValue placeholder="Select" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="negative">Negative</SelectItem>
                            <SelectItem value="trace">Trace</SelectItem>
                            <SelectItem value="1+">1+</SelectItem>
                            <SelectItem value="2+">2+</SelectItem>
                            <SelectItem value="3+">3+</SelectItem>
                            <SelectItem value="4+">4+</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="meds">
                    <div className="space-y-1.5">
                      <Label className="text-[10px]">Medication list</Label>
                      <Textarea
                        placeholder="One medication per line:&#10;Labetalol 200mg PO BID&#10;Ibuprofen 600mg PO q6h&#10;..."
                        value={structured.medications ?? ""}
                        onChange={(e) => setStructured((s) => ({ ...s, medications: e.target.value }))}
                        className="text-xs min-h-[120px] note-text"
                      />
                    </div>
                  </TabsContent>
                </Tabs>
              </div>

              {/* Clinical disclaimer */}
              <div className="p-3 rounded-sm bg-amber-50 border border-amber-200">
                <p className="text-xs text-amber-800 leading-relaxed">
                  <strong>Decision support only.</strong> AI output requires qualified clinical review. Does not diagnose, prescribe, or replace clinical judgment.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
