// swift-tools-version: 5.9
import PackageDescription

// GoogleCast.xcframework (SDK oficial de Google Cast, versión dinámica) lo baja el workflow a ios/Frameworks.
let package = Package(
    name: "CapacitorTelecastLocal",
    platforms: [.iOS(.v15)],
    products: [
        .library(name: "CapacitorTelecastLocal", targets: ["TeleCastPlugin"])
    ],
    dependencies: [
        .package(url: "https://github.com/ionic-team/capacitor-swift-pm.git", from: "8.0.0")
    ],
    targets: [
        .binaryTarget(name: "GoogleCast", path: "ios/Frameworks/GoogleCast.xcframework"),
        .target(
            name: "TeleCastPlugin",
            dependencies: [
                .product(name: "Capacitor", package: "capacitor-swift-pm"),
                .product(name: "Cordova", package: "capacitor-swift-pm"),
                "GoogleCast"
            ],
            path: "ios/Sources/TeleCastPlugin")
    ]
)
