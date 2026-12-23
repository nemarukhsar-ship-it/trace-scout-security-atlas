export type Severity = "critical" | "high" | "medium" | "low";

export const DEFAULT_DATASET = "auth_attack_dataset.csv";

export const kpis = {
  totalEvents: 48213,
  threats: 137,
  duration: "04m 12s",
  riskScore: 92,
  riskLabel: "Critical",
};

export const attackTypes = [
  { key: "bruteForce", label: "Brute Force", count: 82, color: "var(--chart-2)" },
  { key: "portScan", label: "Port Scan", count: 29, color: "var(--chart-1)" },
  { key: "privEsc", label: "Privilege Escalation", count: 14, color: "var(--chart-3)" },
  { key: "fileMod", label: "File Modification", count: 12, color: "var(--chart-5)" },
] as const;

const spikes: Record<number, number> = {
  8: 180,
  9: 240,
  10: 210,
  11: 90,
  13: 120,
  14: 70,
  16: 60,
  19: 45,
  22: 35,
  24: 150,
  25: 80,
};

// One point every 15 seconds from 10:10:00 to 10:18:00.
export const activitySeries = Array.from({ length: 33 }, (_, i) => {
  const totalSeconds = i * 15;
  const minute = 10 + Math.floor(totalSeconds / 60);
  const second = totalSeconds % 60;
  return {
    time: `10:${String(minute).padStart(2, "0")}:${String(second).padStart(2, "0")}`,
    normal: 95 + Math.round(18 * Math.sin(i * 0.7)) + (i % 3) * 4,
    malicious: spikes[i] ?? 0,
  };
});

export type TimelineEvent = {
  id: string;
  time: string;
  source: string;
  actor: string;
  severity: Severity;
  category: string;
  description: string;
};

export const timeline: TimelineEvent[] = [
  {
    id: "e1",
    time: "10:12:04 AM",
    source: "sshd",
    actor: "185.220.101.4",
    severity: "critical",
    category: "Brute Force",
    description: "Multiple failed SSH logins from 185.220.101.4 (214 attempts in 40s)",
  },
  {
    id: "e2",
    time: "10:12:51 AM",
    source: "sshd",
    actor: "185.220.101.4",
    severity: "high",
    category: "Brute Force",
    description: 'Successful password login for user "deploy" after repeated failures',
  },
  {
    id: "e3",
    time: "10:13:20 AM",
    source: "kernel",
    actor: "10.0.4.17",
    severity: "medium",
    category: "Port Scan",
    description: "Internal port scan of 10.0.4.0/24 launched from the compromised host",
  },
  {
    id: "e4",
    time: "10:14:02 AM",
    source: "sudo",
    actor: "deploy",
    severity: "critical",
    category: "Privilege Escalation",
    description: "Root shell obtained through a NOPASSWD sudo rule for /usr/bin/find",
  },
  {
    id: "e5",
    time: "10:14:47 AM",
    source: "auditd",
    actor: "root",
    severity: "high",
    category: "File Modification",
    description: "/etc/passwd and /etc/ssh/sshd_config modified; new user \"svc-backup\" added",
  },
  {
    id: "e6",
    time: "10:15:30 AM",
    source: "cron",
    actor: "root",
    severity: "high",
    category: "File Modification",
    description: "Persistence installed: new job /etc/cron.d/sysupdate runs every 5 minutes",
  },
  {
    id: "e7",
    time: "10:16:16 AM",
    source: "curl",
    actor: "45.153.160.2",
    severity: "critical",
    category: "Exfiltration",
    description: "4.2 MB sent outbound to 45.153.160.2:443 from /var/backups",
  },
];

export const forensicSummary = [
  {
    title: "How it started",
    body: "At 10:12:04 AM an external address (185.220.101.4, a known Tor exit node) began guessing SSH passwords. After 214 failed attempts in 40 seconds it logged in as the \"deploy\" account, which used a weak password and had password login enabled.",
  },
  {
    title: "How it progressed",
    body: "Once inside, the attacker scanned the internal network (10.0.4.0/24) for other open services, then used a misconfigured sudo rule to become root in under two minutes. With root access they edited system account files, added a hidden user and installed a scheduled job to keep access.",
  },
  {
    title: "What was compromised",
    body: "The host should be treated as fully compromised. The deploy account, root, the SSH configuration and /etc/passwd were all changed, and about 4.2 MB from /var/backups was sent to an outside server. Any credentials stored in those backups should be considered exposed.",
  },
];

export const summaryFacts = [
  { label: "Entry point", value: "SSH (port 22)" },
  { label: "Attacker IP", value: "185.220.101.4" },
  { label: "Compromised account", value: "deploy → root" },
  { label: "Data exposed", value: "4.2 MB" },
];

export type Fix = {
  id: string;
  title: string;
  detail: string;
  priority: Extract<Severity, "high" | "medium">;
  command: string;
};

export const fixes: Fix[] = [
  {
    id: "f1",
    title: "Block the attacker's address",
    detail: "Stop all traffic from the source of the brute-force attempts.",
    priority: "high",
    command: "sudo ufw deny from 185.220.101.4",
  },
  {
    id: "f2",
    title: "Lock the compromised account",
    detail: "Disable the deploy account and end its active sessions.",
    priority: "high",
    command: "sudo passwd -l deploy && sudo pkill -KILL -u deploy",
  },
  {
    id: "f3",
    title: "Remove the persistence job and hidden user",
    detail: "Delete the scheduled job and the account the attacker created.",
    priority: "high",
    command: "sudo rm /etc/cron.d/sysupdate && sudo userdel -r svc-backup",
  },
  {
    id: "f4",
    title: "Turn off SSH password logins",
    detail: "Allow key-based logins only, then restart SSH.",
    priority: "high",
    command:
      "sudo sed -i 's/^#\\?PasswordAuthentication.*/PasswordAuthentication no/' /etc/ssh/sshd_config && sudo systemctl restart sshd",
  },
  {
    id: "f5",
    title: "Remove the passwordless sudo rule",
    detail: "Delete the NOPASSWD entry that allowed the jump to root.",
    priority: "medium",
    command: "sudo visudo -f /etc/sudoers.d/deploy",
  },
  {
    id: "f6",
    title: "Ban repeated failed logins automatically",
    detail: "Install fail2ban to block addresses after several failures.",
    priority: "medium",
    command: "sudo apt install -y fail2ban && sudo systemctl enable --now fail2ban",
  },
  {
    id: "f7",
    title: "Watch account files for changes",
    detail: "Add an audit rule so future edits to /etc/passwd are recorded.",
    priority: "medium",
    command: "sudo auditctl -w /etc/passwd -p wa -k passwd_changes",
  },
];

export const reportsHistory = [
  { id: "r1", file: "auth_attack_dataset.csv", date: "Dec 23, 2026", events: 48213, threats: 137, risk: 92, severity: "critical" },
  { id: "r2", file: "web_access_2026-12-19.log", date: "Dec 19, 2026", events: 212904, threats: 41, risk: 61, severity: "high" },
  { id: "r3", file: "winevents_dc01.evtx", date: "Dec 14, 2026", events: 90377, threats: 9, risk: 34, severity: "medium" },
  { id: "r4", file: "nightly_syslog.json", date: "Dec 08, 2026", events: 15820, threats: 0, risk: 8, severity: "low" },
] satisfies ReadonlyArray<{
  id: string;
  file: string;
  date: string;
  events: number;
  threats: number;
  risk: number;
  severity: Severity;
}>;

export const ACCEPTED_EXTENSIONS = [".csv", ".log", ".json", ".evtx"] as const;

export function isAcceptedFile(name: string): boolean {
  const lower = name.toLowerCase();
  return ACCEPTED_EXTENSIONS.some((ext) => lower.endsWith(ext));
}
