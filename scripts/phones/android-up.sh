#!/bin/bash
# Starts the Android phone called "phone" and waits until it can be used.
# look.mjs runs this again when the phone has gone down (PHONES_UP): the
# emulator on GitHub's machines dies now and then, whatever is on its screen.
export ANDROID_AVD_HOME="${ANDROID_AVD_HOME:-$HOME/avd}"
# What is left of one that went down would keep the new one from starting.
pkill -f -- '-avd phone' && sleep 5
rm -f "$ANDROID_AVD_HOME"/phone.avd/*.lock
(
  "$ANDROID_HOME/emulator/emulator" -avd phone -no-window -no-audio -no-boot-anim -no-snapshot \
    -gpu swiftshader_indirect -feature -Vulkan -memory 4096 -cores 3
  echo "the emulator ended with $?; $(free -m | awk '/Mem/ {print $7}') MB free; $(sudo dmesg | tail -3 | tr '\n' ' ')"
) >> emulator.log 2>&1 < /dev/null &
disown
# Asked from here each time: the phone drops the line more than once while it starts.
up=
for _ in $(seq 1 100); do
  [ "$(adb shell getprop sys.boot_completed 2>/dev/null | tr -d '\r')" = 1 ] && adb shell pm path com.android.chrome 2>/dev/null && up=1 && break
  sleep 4
done
sleep 10
adb shell settings put global window_animation_scale 0
adb shell settings put global transition_animation_scale 0
[ -n "$up" ]
