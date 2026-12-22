# Reglas de R8 para Adhani: se achica el código, pero el puente con la web y los plugins quedan intactos.
-keepattributes *Annotation*,Signature,InnerClasses,EnclosingMethod,Exceptions,SourceFile,LineNumberTable
-keepclassmembers class * { @android.webkit.JavascriptInterface <methods>; }
-keep class com.getcapacitor.** { *; }
-keep class com.capacitorjs.** { *; }
-keep class com.dmithbuilds.** { *; }
-dontwarn **

-keep class com.revenuecat.purchases.capacitor.** { *; }
-keep @com.getcapacitor.annotation.CapacitorPlugin class * { *; }
-keep class com.getcapacitor.community.admob.** { *; }
