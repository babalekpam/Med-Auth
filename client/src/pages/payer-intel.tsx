import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PAYER_DATA } from "@/lib/constants";
import { Building2, Phone, TrendingUp, AlertTriangle, Clock } from "lucide-react";

export default function PayerIntel() {
  const payers = Object.entries(PAYER_DATA).sort((a, b) => b[1].rate - a[1].rate);

  return (
    <div className="p-6 space-y-6" data-testid="payer-intel-page">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Building2 className="w-6 h-6 text-primary" />
          Payer Intelligence
        </h1>
        <p className="text-muted-foreground text-sm mt-1">Approval rates, turnaround times, and common denial reasons by payer</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {payers.map(([name, data]) => {
          const rateColor = data.rate >= 80 ? "text-emerald-600 dark:text-emerald-400" : data.rate >= 70 ? "text-amber-600 dark:text-amber-400" : "text-red-600 dark:text-red-400";
          const rateBg = data.rate >= 80 ? "bg-emerald-100 dark:bg-emerald-950/30" : data.rate >= 70 ? "bg-amber-100 dark:bg-amber-950/30" : "bg-red-100 dark:bg-red-950/30";

          return (
            <Card key={name} data-testid={`payer-card-${name.replace(/\s/g, "-").toLowerCase()}`}>
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-semibold text-sm">{name}</h3>
                    <div className="flex items-center gap-2 mt-1">
                      <Phone className="w-3 h-3 text-muted-foreground" />
                      <span className="text-xs text-muted-foreground">{data.phone}</span>
                    </div>
                  </div>
                  <div className={`px-2.5 py-1 rounded-lg text-center ${rateBg}`}>
                    <p className={`text-lg font-bold ${rateColor}`}>{data.rate}%</p>
                    <p className="text-[10px] text-muted-foreground">approval</p>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-2">
                  <Clock className="w-3.5 h-3.5 text-muted-foreground" />
                  <span className="text-xs">Avg. turnaround: <span className="font-semibold">{data.days} days</span></span>
                </div>

                <div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden mb-2">
                    <div
                      className={`h-full rounded-full transition-all duration-700 ${
                        data.rate >= 80 ? "bg-emerald-500" : data.rate >= 70 ? "bg-amber-500" : "bg-red-500"
                      }`}
                      style={{ width: `${data.rate}%` }}
                    />
                  </div>
                </div>

                <div>
                  <p className="text-xs text-muted-foreground mb-2 flex items-center gap-1">
                    <AlertTriangle className="w-3 h-3" /> Common denial reasons
                  </p>
                  <div className="space-y-1.5">
                    {data.denials.map((d, i) => (
                      <div key={i} className="text-xs p-2 rounded bg-muted/60 text-muted-foreground">
                        {d}
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
