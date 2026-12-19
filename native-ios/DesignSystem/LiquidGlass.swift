import SwiftUI

/// Apple Liquid Glass (iOS 26 `glassEffect`) for floating controls, with a material fallback on
/// iOS 17–18. On iOS 26 the system adapts the glass itself for Reduce Transparency and
/// Increase Contrast; the fallback mirrors that with an opaque surface.
struct P100Glass<S: Shape>: ViewModifier {
    let shape: S
    var tint: Color? = nil
    var interactive = false
    @Environment(\.accessibilityReduceTransparency) private var opaque

    func body(content: Content) -> some View {
        if #available(iOS 26.0, *) {
            content.glassEffect(glass, in: shape)
        } else if opaque {
            content.background(tint ?? P100Theme.surface, in: shape)
        } else {
            content
                .background((tint ?? .clear).opacity(0.85), in: shape)
                .background(.regularMaterial, in: shape)
                .overlay(shape.stroke(.primary.opacity(0.12), lineWidth: 0.7))
        }
    }

    @available(iOS 26.0, *)
    private var glass: Glass {
        var glass = Glass.regular
        if let tint { glass = glass.tint(tint) }
        if interactive { glass = glass.interactive() }
        return glass
    }
}

extension View {
    /// Liquid Glass in `shape`. Use only for controls that float above content, not for cards.
    func p100Glass<S: Shape>(in shape: S, tint: Color? = nil, interactive: Bool = false) -> some View {
        modifier(P100Glass(shape: shape, tint: tint, interactive: interactive))
    }

    /// Material circle for toolbar items before iOS 26. On iOS 26 the navigation bar already
    /// wraps toolbar items in system glass, so adding more would draw a ring inside a ring.
    @ViewBuilder func p100ToolbarGlass<S: Shape>(in shape: S) -> some View {
        if #available(iOS 26.0, *) {
            self
        } else {
            p100Glass(in: shape)
        }
    }

    /// Groups nearby glass shapes so iOS 26 blends and morphs them as one material.
    @ViewBuilder func p100GlassGroup(spacing: CGFloat = 12) -> some View {
        if #available(iOS 26.0, *) {
            GlassEffectContainer(spacing: spacing) { self }
        } else {
            self
        }
    }
}

/// True when the app is built with the iOS 26 SDK and running on iOS 26 or later.
var p100SupportsLiquidGlass: Bool {
    if #available(iOS 26.0, *) { return true }
    return false
}
