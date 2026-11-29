import { useEffect, useState } from 'react';
import { Activity, ChevronDown, ChevronUp, X } from 'lucide-react';
import {
  getWebVitalsSnapshot,
  subscribeWebVitals,
  type WebVitalMetric,
  type WebVitalRating,
  type WebVitalsSnapshot,
} from '../utils/webVitals';

function formatMetricMs(ms: number): string {
  if (ms >= 1000) {
    return `${(ms / 1000).toFixed(2)}s`;
  }
  return `${Math.round(ms)}ms`;
}

function getRatingStyles(rating: WebVitalRating): {
  text: string;
  badge: string;
  label: string;
} {
  switch (rating) {
    case 'good':
      return {
        text: 'text-emerald-600 dark:text-emerald-400',
        badge: 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-500/25',
        label: 'Good',
      };
    case 'needs-improvement':
      return {
        text: 'text-amber-600 dark:text-amber-400',
        badge: 'bg-amber-500/12 text-amber-700 dark:text-amber-300 border-amber-500/25',
        label: 'Needs work',
      };
    case 'poor':
      return {
        text: 'text-rose-600 dark:text-rose-400',
        badge: 'bg-rose-500/12 text-rose-700 dark:text-rose-300 border-rose-500/25',
        label: 'Poor',
      };
  }
}

function MetricRow({
  label,
  hint,
  metric,
  suffix,
}: {
  label: string;
  hint: string;
  metric: WebVitalMetric | null;
  suffix?: string;
}) {
  const styles = metric ? getRatingStyles(metric.rating) : null;

  return (
    <div className="flex items-center justify-between gap-4 py-1.5">
      <div className="min-w-0">
        <div className="flex items-center gap-1.5">
          <span className="font-mono text-[11px] font-semibold tracking-wide text-[#090B10] dark:text-white">
            {label}
          </span>
          {metric?.elementLabel && (
            <span className="font-mono text-[10px] text-[#4B5563] dark:text-[#94A3B8] truncate max-w-[96px]">
              &lt;{metric.elementLabel}&gt;
            </span>
          )}
        </div>
        <p className="text-[10px] text-[#4B5563] dark:text-[#94A3B8]">{hint}</p>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {metric && styles ? (
          <>
            <span className={`font-mono text-xs font-semibold tabular-nums ${styles.text}`}>
              {formatMetricMs(metric.value)}
            </span>
            <span
              className={`rounded border px-1.5 py-0.5 font-mono text-[9px] font-medium uppercase tracking-wider ${styles.badge}`}
            >
              {suffix ? `${styles.label} · ${suffix}` : styles.label}
            </span>
          </>
        ) : (
          <span className="font-mono text-[11px] text-[#64748B] dark:text-[#94A3B8]">
            Measuring...
          </span>
        )}
      </div>
    </div>
  );
}

export function PerfDebugOverlay() {
  const [vitals, setVitals] = useState<WebVitalsSnapshot>(() => getWebVitalsSnapshot());
  const [collapsed, setCollapsed] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    return subscribeWebVitals(setVitals);
  }, []);

  if (!import.meta.env.DEV || dismissed) {
    return null;
  }

  return (
    <aside
      aria-label="Development performance metrics"
      className="fixed bottom-5 left-5 z-40 w-[268px] rounded-xl border border-[#DCE2EC] dark:border-[#242D3F] bg-white/95 dark:bg-[#0B0E16]/95 text-[#090B10] dark:text-[#F4F6FA] shadow-[0_12px_32px_rgba(16,17,20,0.1)] dark:shadow-[0_14px_36px_rgba(0,0,0,0.65)]"
    >
      <div className="flex items-center justify-between gap-2 px-3 py-2 border-b border-[#DCE2EC]/80 dark:border-[#242D3F]/80">
        <div className="flex items-center gap-1.5">
          <Activity className="w-3.5 h-3.5 text-[#1677FF] dark:text-[#60A5FA]" strokeWidth={1.75} />
          <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#3F4856] dark:text-[#CBD5E1]">
            Dev Perf · Vitals
          </span>
        </div>

        <div className="flex items-center gap-0.5">
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? 'Expand performance metrics' : 'Collapse performance metrics'}
            className="p-1 rounded hover:bg-[#F1F5F9] dark:hover:bg-[#151C2C] text-[#4B5563] dark:text-[#94A3B8] cursor-pointer"
          >
            {collapsed ? (
              <ChevronUp className="w-3.5 h-3.5" strokeWidth={1.75} />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" strokeWidth={1.75} />
            )}
          </button>
          <button
            type="button"
            onClick={() => setDismissed(true)}
            aria-label="Dismiss performance metrics"
            className="p-1 rounded hover:bg-[#F1F5F9] dark:hover:bg-[#151C2C] text-[#4B5563] dark:text-[#94A3B8] cursor-pointer"
          >
            <X className="w-3.5 h-3.5" strokeWidth={1.75} />
          </button>
        </div>
      </div>

      {!collapsed && (
        <div className="px-3 py-2 divide-y divide-[#DCE2EC]/60 dark:divide-[#242D3F]/60">
          <MetricRow
            label="FCP"
            hint="First Contentful Paint"
            metric={vitals.fcp}
          />
          <MetricRow
            label="LCP"
            hint="Largest Contentful Paint"
            metric={vitals.lcp}
            suffix={vitals.lcpFinalized ? 'Final' : undefined}
          />
        </div>
      )}
    </aside>
  );
}
