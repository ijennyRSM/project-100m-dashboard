import SwiftUI

enum AppTab: String, CaseIterable {
    case feed, today, train, health, me
    var title: String { rawValue.capitalized }
    var symbol: String {
        switch self {
        case .feed: return "house"
        case .today: return "sun.max"
        case .train: return "figure.run"
        case .health: return "heart.text.square"
        case .me: return "person.crop.circle"
        }
    }
}

struct RootView: View {
    @AppStorage("project100m.selectedTab") private var storedTab = AppTab.today.rawValue
    @State private var feedPath = NavigationPath()
    @State private var todayPath = NavigationPath()
    @State private var trainPath = NavigationPath()
    @State private var healthPath = NavigationPath()
    @State private var mePath = NavigationPath()
    private var selection: Binding<AppTab> {
        Binding(get: { AppTab(rawValue: storedTab) ?? .today }, set: { storedTab = $0.rawValue })
    }

    var body: some View {
        if #available(iOS 26.0, *) {
            glassTabs
        } else {
            capsuleTabs
        }
    }

    /// iOS 26: the system tab bar is Apple's own Liquid Glass. It floats over content, its
    /// selection lens can be dragged between tabs, and it shrinks while the user scrolls down.
    @available(iOS 26.0, *)
    private var glassTabs: some View {
        TabView(selection: selection) {
            ForEach(AppTab.allCases, id: \.self) { tab in
                Tab(tab.title, systemImage: tab.symbol, value: tab) { stack(for: tab) }
            }
        }
        // UI tests keep the full bar so every tab stays tappable; one test opts in to minimizing.
        .tabBarMinimizeBehavior(Self.minimizesOnScroll ? .onScrollDown : .never)
        .tint(P100Theme.accent)
    }

    /// iOS 17–18: material capsule that imitates the floating bar (no system glass API).
    private var capsuleTabs: some View {
        TabView(selection: selection) {
            ForEach(AppTab.allCases, id: \.self) { tab in
                stack(for: tab)
                    .toolbar(.hidden, for: .tabBar)
                    .tabItem { Label(tab.title, systemImage: tab.symbol) }.tag(tab)
            }
        }
        .toolbar(.hidden, for: .tabBar)
        .safeAreaInset(edge: .bottom, spacing: 0) { MaterialCapsuleBar(selection: selection) }
        .tint(P100Theme.accent)
    }

    @ViewBuilder private func stack(for tab: AppTab) -> some View {
        switch tab {
        case .feed: NavigationStack(path: $feedPath) { FeedScreen() }
        case .today: NavigationStack(path: $todayPath) { TodayScreen() }
        case .train: NavigationStack(path: $trainPath) { TrainingScreen() }
        case .health: NavigationStack(path: $healthPath) { HealthScreen() }
        case .me: NavigationStack(path: $mePath) { MeScreen() }
        }
    }

    private static var minimizesOnScroll: Bool {
        !UITestConfiguration.enabled || ProcessInfo.processInfo.arguments.contains("--ui-glass-minimize")
    }
}

#Preview {
    RootView()
        .environmentObject(HealthKitService())
        .environmentObject(AccountModel.uiTesting())
        .environmentObject(TrainingModel(root: TrainingModel.uiTestingRoot(reset: false)))
}
