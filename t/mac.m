// Small Mac helper: reads one command per line on stdin, answers with one line.
#import <AppKit/AppKit.h>
#import <CoreAudio/CoreAudio.h>
static void post(CGEventRef e) { CGEventPost(kCGHIDEventTap, e); CFRelease(e); }
static NSString *json(id o) { return [[NSString alloc] initWithData:[NSJSONSerialization dataWithJSONObject:o options:0 error:nil] encoding:NSUTF8StringEncoding]; }
static UInt32 num(AudioObjectID o, AudioObjectPropertySelector s) { AudioObjectPropertyAddress a = { s, kAudioObjectPropertyScopeGlobal, kAudioObjectPropertyElementMain }; UInt32 v = 0, n = sizeof v; return AudioObjectGetPropertyData(o, &a, 0, NULL, &n, &v) ? 0 : v; }
int main(void) { @autoreleasepool {
  static CGPoint at; static int held = 0; puts("ready"); fflush(stdout); char buf[4096];
  while (fgets(buf, sizeof buf, stdin)) @autoreleasepool {
    char c[32] = ""; int a = 0, b = 0; sscanf(buf, "%31s %d %d", c, &a, &b); NSString *r = @"ok";
    if (!strcmp(c, "wins")) { NSArray *l = CFBridgingRelease(CGWindowListCopyWindowInfo(kCGWindowListOptionOnScreenOnly, kCGNullWindowID)); NSMutableArray *o = [NSMutableArray new];
      for (NSDictionary *w in l) { NSDictionary *q = w[@"kCGWindowBounds"]; [o addObject:@{ @"pid": w[@"kCGWindowOwnerPID"], @"owner": w[@"kCGWindowOwnerName"] ?: @"", @"alpha": w[@"kCGWindowAlpha"], @"x": q[@"X"], @"y": q[@"Y"], @"w": q[@"Width"], @"h": q[@"Height"], @"layer": w[@"kCGWindowLayer"] }]; } r = json(o); }
    // which programs have the sound output / input of this Mac running right now, as the system itself sees it
    else if (!strcmp(c, "audio")) { NSMutableArray *o = [NSMutableArray new]; AudioObjectPropertyAddress p = { kAudioHardwarePropertyProcessObjectList, kAudioObjectPropertyScopeGlobal, kAudioObjectPropertyElementMain }; UInt32 n = 0;
      if (AudioObjectGetPropertyDataSize(kAudioObjectSystemObject, &p, 0, NULL, &n)) r = @"null"; else { AudioObjectID ids[1024]; if (n > sizeof ids) n = sizeof ids; AudioObjectGetPropertyData(kAudioObjectSystemObject, &p, 0, NULL, &n, ids);
        for (UInt32 i = 0; i < n / sizeof *ids; i++) [o addObject:@{ @"pid": @(num(ids[i], kAudioProcessPropertyPID)), @"out": @(num(ids[i], kAudioProcessPropertyIsRunningOutput)), @"in": @(num(ids[i], kAudioProcessPropertyIsRunningInput)) }]; r = json(o); } }
    else if (!strcmp(c, "move")) { at = CGPointMake(a, b); post(CGEventCreateMouseEvent(NULL, held ? kCGEventLeftMouseDragged : kCGEventMouseMoved, at, kCGMouseButtonLeft)); }
    else if (!strcmp(c, "btn")) { held = a == 2; post(CGEventCreateMouseEvent(NULL, a == 2 ? kCGEventLeftMouseDown : kCGEventLeftMouseUp, at, kCGMouseButtonLeft)); }
    else if (!strcmp(c, "ax")) r = AXIsProcessTrusted() ? @"yes" : @"no";
    else r = @"unknown";
    puts(r.UTF8String); fflush(stdout);
  } } return 0; }
