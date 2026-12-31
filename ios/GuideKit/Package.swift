// swift-tools-version: 6.0
import PackageDescription

// No platform list: the iOS app sets its own deployment target, and `swift test`
// has to run on Linux as well as on a Mac.
let package = Package(
   name: "GuideKit",
   products: [
      .library(name: "GuideKit", targets: ["GuideKit"]),
   ],
   targets: [
      .target(
         name: "GuideKit",
         resources: [
            .process("Resources"),
         ]
      ),
      .testTarget(
         name: "GuideKitTests",
         dependencies: ["GuideKit"],
         resources: [
            .process("Fixtures"),
         ]
      ),
   ]
)
