// Small Mac helper: reads one command per line on stdin, answers with one line.
#import <AppKit/AppKit.h>
static void post(CGEventRef e) { CGEventPost(kCGHIDEventTap, e); CFRelease(e); }
int main(void) { @autoreleasepool {
  static CGPoint at; static int held = 0; puts("ready"); fflush(stdout); char buf[4096];
  while (fgets(buf, sizeof buf, stdin)) @autoreleasepool {
    char c[32] = ""; int a = 0, b = 0; sscanf(buf, "%31s %d %d", c, &a, &b); NSString *r = @"ok";
    if (!strcmp(c, "wins")) { NSArray *l = CFBridgingRelease(CGWindowListCopyWindowInfo(kCGWindowListOptionOnScreenOnly, kCGNullWindowID)); NSMutableArray *o = [NSMutableArray new];
      for (NSDictionary *w in l) { NSDictionary *q = w[@"kCGWindowBounds"]; [o addObject:@{ @"pid": w[@"kCGWindowOwnerPID"], @"x": q[@"X"], @"y": q[@"Y"], @"w": q[@"Width"], @"h": q[@"Height"], @"cls": [w[@"kCGWindowLayer"] stringValue] }]; }
      r = [[NSString alloc] initWithData:[NSJSONSerialization dataWithJSONObject:o options:0 error:nil] encoding:NSUTF8StringEncoding]; }
    else if (!strcmp(c, "move")) { at = CGPointMake(a, b); post(CGEventCreateMouseEvent(NULL, held ? kCGEventLeftMouseDragged : kCGEventMouseMoved, at, kCGMouseButtonLeft)); }
    else if (!strcmp(c, "btn")) { held = a == 2; post(CGEventCreateMouseEvent(NULL, a == 2 ? kCGEventLeftMouseDown : a == 4 ? kCGEventLeftMouseUp : a == 8 ? kCGEventRightMouseDown : kCGEventRightMouseUp, at, a > 4 ? kCGMouseButtonRight : kCGMouseButtonLeft)); }
    else if (!strcmp(c, "key")) { post(CGEventCreateKeyboardEvent(NULL, a, true)); usleep(40000); post(CGEventCreateKeyboardEvent(NULL, a, false)); }
    else if (!strcmp(c, "pos")) { CGEventRef e = CGEventCreate(NULL); CGPoint q = CGEventGetLocation(e); CFRelease(e); r = [NSString stringWithFormat:@"%.0f,%.0f", q.x, q.y]; }
    else if (!strcmp(c, "screen")) { NSScreen *n = NSScreen.screens[0]; r = [NSString stringWithFormat:@"[%.0f,%.0f,%.0f,%.0f]", n.frame.size.width, n.frame.size.height, n.visibleFrame.size.width, n.visibleFrame.size.height]; }
    else if (!strcmp(c, "modes") || !strcmp(c, "mode")) { CGDirectDisplayID D = CGMainDisplayID(); NSArray *l = CFBridgingRelease(CGDisplayCopyAllDisplayModes(D, (__bridge CFDictionaryRef)@{ (__bridge NSString *)kCGDisplayShowDuplicateLowResolutionModes: @YES }));
      if (c[4]) { CGDisplayModeRef cur = CGDisplayCopyDisplayMode(D); NSMutableArray *o = [NSMutableArray new]; for (NSUInteger i = 0; i < l.count; i++) { CGDisplayModeRef m = (__bridge CGDisplayModeRef)l[i]; size_t w = CGDisplayModeGetWidth(m); [o addObject:@{ @"i": @(i), @"w": @(w), @"h": @(CGDisplayModeGetHeight(m)), @"s": @(CGDisplayModeGetPixelWidth(m) / (w ? w : 1)), @"now": @(CFEqual(m, cur)) }]; }
        r = [[NSString alloc] initWithData:[NSJSONSerialization dataWithJSONObject:o options:0 error:nil] encoding:NSUTF8StringEncoding]; }
      else r = a >= 0 && a < (int)l.count ? [NSString stringWithFormat:@"set %d", CGDisplaySetDisplayMode(D, (__bridge CGDisplayModeRef)l[a], NULL)] : @"no such mode"; }
    else r = @"unknown";
    puts(r.UTF8String); fflush(stdout);
  } } return 0; }
