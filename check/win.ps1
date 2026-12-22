# Small Windows helper: reads one command per line on stdin, answers with one line.
$ErrorActionPreference = 'Stop'
Add-Type -ReferencedAssemblies System.Drawing @'
using System; using System.Text; using System.Collections.Generic; using System.Runtime.InteropServices; using System.Drawing;
public static class H {
  [StructLayout(LayoutKind.Sequential)] public struct R { public int l, t, r, b; }
  public delegate bool P(IntPtr h, IntPtr l);
  [DllImport("user32.dll")] static extern bool EnumWindows(P p, IntPtr l);
  [DllImport("user32.dll")] static extern bool IsWindowVisible(IntPtr h);
  [DllImport("user32.dll")] static extern uint GetWindowThreadProcessId(IntPtr h, out uint p);
  [DllImport("user32.dll")] static extern bool GetWindowRect(IntPtr h, out R r);
  [DllImport("user32.dll", CharSet = CharSet.Unicode)] static extern int GetClassName(IntPtr h, StringBuilder s, int n);
  [DllImport("user32.dll")] public static extern bool SetCursorPos(int x, int y);
  [DllImport("user32.dll")] public static extern void mouse_event(uint f, int x, int y, uint d, UIntPtr e);
  [DllImport("user32.dll")] public static extern void keybd_event(byte k, byte s, uint f, UIntPtr e);
  [DllImport("user32.dll")] public static extern bool SetProcessDPIAware();
  [DllImport("user32.dll")] static extern int GetWindowLong(IntPtr h, int i);
  [DllImport("user32.dll")] public static extern bool GetCursorPos(out Point p);
  public static string Wins() { var o = new List<string>(); EnumWindows((h, l) => { if (!IsWindowVisible(h)) return true; uint p; GetWindowThreadProcessId(h, out p); R r; GetWindowRect(h, out r); var s = new StringBuilder(99); GetClassName(h, s, 99); if (r.r - r.l > 20 && r.b - r.t > 20) o.Add("{\"pid\":" + p + ",\"x\":" + r.l + ",\"y\":" + r.t + ",\"w\":" + (r.r - r.l) + ",\"h\":" + (r.b - r.t) + ",\"thru\":" + ((GetWindowLong(h, -20) & 0x20) != 0 ? 1 : 0) + ",\"cls\":\"" + s.ToString().Replace("\\", "").Replace("\"", "") + "\"}"); return true; }, IntPtr.Zero); return "[" + String.Join(",", o) + "]"; }
}
'@
Add-Type -AssemblyName System.Windows.Forms; [void][H]::SetProcessDPIAware(); $z = [UIntPtr]::Zero
[Console]::Out.WriteLine('ready')
while (($line = [Console]::In.ReadLine()) -ne $null) {
  $a = $line.Split(' '); $r = 'ok'
  try { switch ($a[0]) {
    'wins' { $r = [H]::Wins() }
    'move' { [void][H]::SetCursorPos([int]$a[1], [int]$a[2]) }
    'pos' { $p = New-Object System.Drawing.Point; [void][H]::GetCursorPos([ref]$p); $r = "$($p.X),$($p.Y)" }
    'btn' { [H]::mouse_event([uint32]$a[1], 0, 0, 0, $z) }
    'key' { [H]::keybd_event([byte]$a[1], 0, 0, $z); Start-Sleep -Milliseconds 40; [H]::keybd_event([byte]$a[1], 0, 2, $z) }
    'shot' { $b = [System.Windows.Forms.Screen]::PrimaryScreen.Bounds; $m = New-Object System.Drawing.Bitmap $b.Width, $b.Height; $g = [System.Drawing.Graphics]::FromImage($m); $g.CopyFromScreen(0, 0, 0, 0, $m.Size); $m.Save($a[1]); $r = "$($b.Width)x$($b.Height)" }
    'procs' { $r = ConvertTo-Json -Compress @(Get-CimInstance Win32_Process | Where-Object { $_.Name -like '*Kuroneko*' } | ForEach-Object { @{ pid = $_.ProcessId; ppid = $_.ParentProcessId; exe = $_.ExecutablePath; child = [bool]($_.CommandLine -match '--type=') } }) }
  } } catch { $r = 'ERR ' + ($_.Exception.Message -replace '\s+', ' ') }
  [Console]::Out.WriteLine($r)
}
