# Builds the debug APK.
# Gradle runs on Android Studio's bundled JDK rather than the system Java 27,
# which the Android Gradle Plugin does not accept.
$env:JAVA_HOME = 'C:\Program Files\Android\Android Studio\jbr'
$env:ANDROID_HOME = 'C:\Users\champ\AppData\Local\Android\Sdk'
$gradle = Join-Path $env:USERPROFILE '.gradle\wrapper\dists\gradle-9.9.3-bin\190gi9k6l4f1fob4sut7oct5\gradle-9.9.3\bin\gradle.bat'
# Gradle 9 turns the configuration cache on by default, which happily
# replays an earlier failed configuration; this build reads local.properties
# and the environment fresh every time.
& $gradle assembleDebug --console=plain --no-configuration-cache
