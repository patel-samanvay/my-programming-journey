import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  BookOpen,
  Clock3,
  FileText,
  Globe,
  Network,
  Radar,
  Server,
  Shield,
  UserSearch,
} from 'lucide-react';
import { CircleMarker, MapContainer, TileLayer, Tooltip } from 'react-leaflet';

const navItems = [
  ['Overview', Radar],
  ['Live Threat Feed', Activity],
  ['Threat Actor Profiles', UserSearch],
  ['Dark Web Intelligence', Globe],
  ['Network & Endpoint Events', Network],
  ['Geo Intelligence Map', Globe],
  ['Intelligence Reports', FileText],
  ['System Logs', BookOpen],
];

const threatOrigins = [
  { id: 1, city: 'Moscow', country: 'RU', lat: 55.7558, lng: 37.6176, severity: 'High' },
  { id: 2, city: 'Pyongyang', country: 'KP', lat: 39.0392, lng: 125.7625, severity: 'Critical' },
  { id: 3, city: 'Tehran', country: 'IR', lat: 35.6892, lng: 51.389, severity: 'Elevated' },
  { id: 4, city: 'Lagos', country: 'NG', lat: 6.5244, lng: 3.3792, severity: 'Medium' },
  { id: 5, city: 'São Paulo', country: 'BR', lat: -23.5505, lng: -46.6333, severity: 'High' },
];

const actors = [
  {
    alias: 'SABLE JACKAL',
    risk: 'Critical',
    lastSeen: '12 min ago',
    platforms: ['Telegram', 'XSS Forum', 'TOR relay cluster'],
    summary: 'Coordinating credential theft campaigns against public sector VPN gateways.',
    timeline: ['TOR beaconing detected', 'Leaked panel access token sold', 'Credential spray campaign'],
  },
  {
    alias: 'NIGHT CASCADE',
    risk: 'High',
    lastSeen: '38 min ago',
    platforms: ['Discord', 'DarkMarket', 'Paste channels'],
    summary: 'Operational chatter around fresh access to healthcare contractor environment.',
    timeline: ['Dark web mention spike', 'Privilege escalation script shared', 'Data staging activity'],
  },
  {
    alias: 'IRON PHANTOM',
    risk: 'High',
    lastSeen: '1 hr ago',
    platforms: ['Breach forum', 'Private channels'],
    summary: 'Observed purchasing zero-day brokered exploit chain for edge appliances.',
    timeline: ['Domain registration pattern flagged', 'Suspicious login from rare ASN', 'C2 infra warmed up'],
  },
  {
    alias: 'EMBER QUILL',
    risk: 'Medium',
    lastSeen: '2 hr ago',
    platforms: ['Onion board', 'Carding market'],
    summary: 'Lower-volume phishing kit distribution campaign targeting logistics sectors.',
    timeline: ['Template update observed', 'Malspam list acquired', 'First victim telemetry hit'],
  },
];

const severityColor = {
  Critical: 'text-critical border-critical/50 bg-critical/10',
  High: 'text-high border-high/50 bg-high/10',
  Medium: 'text-medium border-medium/50 bg-medium/10',
  Elevated: 'text-high border-high/50 bg-high/10',
  Normal: 'text-low border-low/50 bg-low/10',
};

const feedSeed = [
  { timestamp: '14:21:12Z', type: 'Credential Stuffing', source: 'Global Honeynet', severity: 'High', confidence: 92 },
  { timestamp: '14:21:35Z', type: 'C2 Beacon', source: 'Endpoint EDR Cluster', severity: 'Critical', confidence: 97 },
  { timestamp: '14:22:01Z', type: 'Dark Web Mention', source: 'Onion crawler', severity: 'Medium', confidence: 78 },
  { timestamp: '14:22:25Z', type: 'Suspicious Login', source: 'Identity telemetry', severity: 'High', confidence: 88 },
];

const randomFeedEntry = () => {
  const types = ['DGA Activity', 'Ransomware IOC', 'Breach Marketplace Listing', 'Lateral Movement Alert', 'Exploit Attempt'];
  const sources = ['SIGINT relay', 'Threat intel API', 'Endpoint SOC stream', 'Cloud audit trail', 'Malware sandbox'];
  const severities = ['Medium', 'High', 'Critical'];
  const now = new Date().toISOString().split('T')[1].replace('.', ':').slice(0, 8) + 'Z';

  return {
    timestamp: now,
    type: types[Math.floor(Math.random() * types.length)],
    source: sources[Math.floor(Math.random() * sources.length)],
    severity: severities[Math.floor(Math.random() * severities.length)],
    confidence: Math.floor(Math.random() * 25) + 75,
  };
};

export default function App() {
  const [utcClock, setUtcClock] = useState(new Date().toUTCString().slice(17, 25));
  const [feed, setFeed] = useState(feedSeed);
  const [selectedActor, setSelectedActor] = useState(actors[0]);

  useEffect(() => {
    const clockInterval = setInterval(() => {
      setUtcClock(new Date().toUTCString().slice(17, 25));
    }, 1000);

    const feedInterval = setInterval(() => {
      setFeed((prev) => [randomFeedEntry(), ...prev].slice(0, 8));
    }, 4500);

    return () => {
      clearInterval(clockInterval);
      clearInterval(feedInterval);
    };
  }, []);

  const activeAlerts = feed.filter((item) => item.severity !== 'Medium').length + 7;
  const threatLevel = useMemo(() => {
    if (feed.some((entry) => entry.severity === 'Critical')) return 'Critical';
    if (feed.some((entry) => entry.severity === 'High')) return 'High';
    return 'Elevated';
  }, [feed]);

  return (
    <div className="min-h-screen bg-bg text-slate-200">
      <header className="glass-panel mx-3 mt-3 rounded-xl px-5 py-3 shadow-glow">
        <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
          <div>
            <h1 className="text-lg font-semibold text-slate-100">Cyber Threat Intelligence Fusion System</h1>
            <p className="text-xs text-slate-400">National Cyber Intelligence Agency · Unified Operations Console</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge label="Threat Level" value={threatLevel} tone={severityColor[threatLevel]} />
            <StatusBadge label="Active Alerts" value={String(activeAlerts)} tone="text-high border-high/50 bg-high/10" />
            <StatusBadge label="Sources" value="43 Connected" tone="text-accent border-accent/50 bg-accent/10" />
            <StatusBadge label="UTC" value={utcClock} tone="text-slate-300 border-slate-500/50 bg-slate-700/25" icon={Clock3} />
            <StatusBadge label="System" value="Operational" tone="text-low border-low/50 bg-low/10" icon={Shield} />
          </div>
        </div>
      </header>

      <main className="grid min-h-[calc(100vh-92px)] grid-cols-12 gap-3 p-3">
        <aside className="glass-panel col-span-12 rounded-xl p-3 xl:col-span-2">
          <nav className="space-y-1">
            {navItems.map(([label, Icon], idx) => (
              <button
                key={label}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm transition ${
                  idx === 0 ? 'bg-accent/20 text-slate-100' : 'text-slate-300 hover:bg-slate-700/30'
                }`}
              >
                <Icon size={16} className="text-accent" />
                {label}
              </button>
            ))}
          </nav>
        </aside>

        <section className="col-span-12 grid grid-cols-12 gap-3 xl:col-span-7">
          <div className="glass-panel col-span-12 rounded-xl p-3">
            <PanelTitle title="Live Threat Map" subtitle="Realtime origin tracing & command visibility" />
            <div className="h-[280px] overflow-hidden rounded-lg border border-slate-700/40">
              <MapContainer center={[24, 11]} zoom={2} minZoom={2} className="h-full w-full">
                <TileLayer url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" />
                {threatOrigins.map((origin) => (
                  <CircleMarker
                    key={origin.id}
                    center={[origin.lat, origin.lng]}
                    radius={8}
                    pathOptions={{
                      color: origin.severity === 'Critical' ? '#ff4d4f' : origin.severity === 'High' ? '#ff9f43' : '#ffd166',
                      fillOpacity: 0.7,
                    }}
                  >
                    <Tooltip>{`${origin.city}, ${origin.country} · ${origin.severity}`}</Tooltip>
                  </CircleMarker>
                ))}
              </MapContainer>
            </div>
          </div>

          <div className="glass-panel col-span-12 rounded-xl p-3 lg:col-span-8">
            <PanelTitle title="Real-Time Threat Feed" subtitle="Auto-updating fused intelligence events" />
            <div className="overflow-hidden rounded-lg border border-slate-700/40">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-900/50 text-slate-400">
                  <tr>
                    <th className="px-3 py-2">Timestamp</th>
                    <th className="px-3 py-2">Threat Type</th>
                    <th className="px-3 py-2">Source</th>
                    <th className="px-3 py-2">Severity</th>
                    <th className="px-3 py-2">Confidence</th>
                  </tr>
                </thead>
                <tbody>
                  {feed.map((item, idx) => (
                    <tr key={`${item.timestamp}-${idx}`} className="border-t border-slate-700/30 text-slate-200">
                      <td className="px-3 py-2 font-medium text-slate-300">{item.timestamp}</td>
                      <td className="px-3 py-2">{item.type}</td>
                      <td className="px-3 py-2 text-slate-400">{item.source}</td>
                      <td className="px-3 py-2">
                        <span className={`rounded-full border px-2 py-0.5 ${severityColor[item.severity]}`}>{item.severity}</span>
                      </td>
                      <td className="px-3 py-2">{item.confidence}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="glass-panel col-span-12 rounded-xl p-3 lg:col-span-4">
            <PanelTitle title="Correlation Engine" subtitle="Cross-platform entity resolution" />
            <div className="space-y-3 text-sm">
              <Metric label="Detected Alias" value="SABLE JACKAL" />
              <Metric label="Linked Platforms" value="6 channels" />
              <Metric label="Risk Score" value="94 / 100" />
              <Metric label="Confidence" value="96%" />
              <div className="rounded-lg border border-slate-700/40 bg-slate-900/40 p-3 text-slate-300">
                Activity summary: Coordinated ransomware pre-positioning across healthcare and energy sectors.
              </div>
            </div>
          </div>

          <div className="glass-panel col-span-12 rounded-xl p-3">
            <PanelTitle title="Event Timeline" subtitle="Correlated sequence of notable operations" />
            <div className="grid grid-cols-1 gap-2 md:grid-cols-4">
              {['Dark web mention', 'Breach detection', 'Suspicious login', 'Domain registration'].map((event, idx) => (
                <div key={event} className="rounded-lg border border-slate-700/40 bg-slate-900/35 p-3 text-xs">
                  <p className="text-slate-400">T+{idx * 8} min</p>
                  <p className="mt-1 text-sm text-slate-100">{event}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="glass-panel col-span-12 rounded-xl p-3">
            <PanelTitle title="AI Intelligence Summary Feed" subtitle="Machine-assisted analyst recommendations" />
            <div className="space-y-2 text-sm">
              <SummaryCard
                title="Threat Overview"
                body="Campaign activity indicates coordinated initial access operations using stolen SSO tokens and newly registered phishing infrastructure."
              />
              <SummaryCard
                title="Risk Assessment"
                body="Critical risk to healthcare cloud workloads; medium risk to public infrastructure due to observed recon in OT-adjacent assets."
              />
              <SummaryCard
                title="Recommended Monitoring"
                body="Increase scrutiny on privileged authentication flows, isolate anomalous endpoints, and prioritize IOC sweeps in VPN concentrators."
              />
            </div>
          </div>
        </section>

        <aside className="col-span-12 grid grid-cols-1 gap-3 xl:col-span-3">
          <div className="glass-panel rounded-xl p-3">
            <PanelTitle title="High-Risk Actor List" subtitle="Priority entities under watch" />
            <div className="max-h-[270px] space-y-2 overflow-y-auto pr-1">
              {actors.map((actor) => (
                <button
                  key={actor.alias}
                  onClick={() => setSelectedActor(actor)}
                  className="w-full rounded-lg border border-slate-700/40 bg-slate-900/30 p-3 text-left text-sm hover:border-accent/50"
                >
                  <div className="flex items-center justify-between">
                    <p className="font-semibold text-slate-100">{actor.alias}</p>
                    <span className={`rounded-full border px-2 py-0.5 text-xs ${severityColor[actor.risk]}`}>{actor.risk}</span>
                  </div>
                  <p className="mt-1 text-xs text-slate-400">Last seen {actor.lastSeen}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="glass-panel rounded-xl p-3">
            <PanelTitle title="Actor Profile Preview" subtitle="Focused entity dossier" />
            <h3 className="text-sm font-semibold text-slate-100">{selectedActor.alias}</h3>
            <p className="mt-1 text-xs text-slate-400">Aliases and activity mapped across channels</p>
            <div className="mt-3 space-y-2 text-xs text-slate-300">
              <div>
                <span className="text-slate-500">Platforms:</span> {selectedActor.platforms.join(', ')}
              </div>
              <div>
                <span className="text-slate-500">Risk Score:</span> {selectedActor.risk === 'Critical' ? '94' : selectedActor.risk === 'High' ? '87' : '72'}
              </div>
              <div>
                <span className="text-slate-500">Summary:</span> {selectedActor.summary}
              </div>
              <div>
                <p className="mb-1 text-slate-500">Activity Timeline:</p>
                <ul className="list-inside list-disc space-y-1">
                  {selectedActor.timeline.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <div className="glass-panel rounded-xl p-3">
            <PanelTitle title="Active Incidents Counter" subtitle="Case management snapshot" />
            <div className="grid grid-cols-3 gap-2 text-center text-xs">
              <CounterCard icon={AlertTriangle} label="Open Cases" value="28" tone="text-critical" />
              <CounterCard icon={Server} label="Investigating" value="11" tone="text-high" />
              <CounterCard icon={Shield} label="Closed Today" value="17" tone="text-low" />
            </div>
          </div>
        </aside>
      </main>
    </div>
  );
}

function PanelTitle({ title, subtitle }) {
  return (
    <div className="mb-3">
      <h2 className="text-sm font-semibold tracking-wide text-slate-100">{title}</h2>
      <p className="text-xs text-slate-400">{subtitle}</p>
    </div>
  );
}

function StatusBadge({ label, value, tone, icon: Icon }) {
  return (
    <div className={`rounded-lg border px-3 py-1.5 text-xs ${tone}`}>
      <div className="flex items-center gap-1 font-medium">
        {Icon ? <Icon size={12} /> : null}
        {label}
      </div>
      <div className="text-sm text-slate-100">{value}</div>
    </div>
  );
}

function Metric({ label, value }) {
  return (
    <div className="rounded-lg border border-slate-700/40 bg-slate-900/30 p-3">
      <p className="text-xs text-slate-500">{label}</p>
      <p className="mt-1 font-medium text-slate-100">{value}</p>
    </div>
  );
}

function SummaryCard({ title, body }) {
  return (
    <div className="rounded-lg border border-slate-700/40 bg-slate-900/35 p-3">
      <p className="text-xs uppercase tracking-wider text-accent">{title}</p>
      <p className="mt-1 text-slate-300">{body}</p>
    </div>
  );
}

function CounterCard({ icon: Icon, label, value, tone }) {
  return (
    <div className="rounded-lg border border-slate-700/40 bg-slate-900/35 p-3">
      <Icon size={14} className={`mx-auto mb-1 ${tone}`} />
      <p className="text-slate-400">{label}</p>
      <p className={`mt-1 text-lg font-semibold ${tone}`}>{value}</p>
    </div>
  );
}
