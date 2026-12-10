import ExpoModulesCore

public final class BlvckGlassNavbarModule: Module {
  public func definition() -> ModuleDefinition {
    Name("BlvckGlassNavbar")

    View(GlassMenuView.self) {
      Prop("visible") { (view: GlassMenuView, value: Bool?) in
        view.isVisible = value ?? false
      }

      Prop("items") { (view: GlassMenuView, value: [String]?) in
        view.items = value ?? []
      }

      Events("onItemPress")
    }

    View(GlassFilterMenuView.self) {
      ViewName("GlassFilterMenu")

      Prop("visible") { (view: GlassFilterMenuView, value: Bool?) in
        view.isVisible = value ?? false
      }

      Prop("sections") { (view: GlassFilterMenuView, value: [FilterSectionRecord]?) in
        view.sections = value ?? []
      }

      Prop("viewAllLabel") { (view: GlassFilterMenuView, value: String?) in
        view.viewAllLabel = value ?? "View all"
      }

      Prop("opensAbove") { (view: GlassFilterMenuView, value: Bool?) in
        view.opensAbove = value ?? true
      }

      Events("onViewAll", "onSelect")
    }

    View(GlassSimpleMenuView.self) {
      ViewName("GlassSimpleMenu")

      Prop("visible") { (view: GlassSimpleMenuView, value: Bool?) in
        view.isVisible = value ?? false
      }

      Prop("options") { (view: GlassSimpleMenuView, value: [SimpleOptionRecord]?) in
        view.options = value ?? []
      }

      Prop("selectedId") { (view: GlassSimpleMenuView, value: String?) in
        view.selectedId = value ?? ""
      }

      Prop("opensAbove") { (view: GlassSimpleMenuView, value: Bool?) in
        view.opensAbove = value ?? false
      }

      Events("onSelect")
    }

    View(GlassNumericAmountView.self) {
      ViewName("GlassNumericAmount")

      Prop("currencyCode") { (view: GlassNumericAmountView, value: String?) in
        view.currencyCode = value ?? "USD"
      }

      Prop("currencySymbol") { (view: GlassNumericAmountView, value: String?) in
        view.currencySymbol = value ?? "$"
      }

      Prop("symbolPosition") { (view: GlassNumericAmountView, value: String?) in
        view.symbolPosition = value ?? "prefix"
      }

      Prop("amount") { (view: GlassNumericAmountView, value: Double?) in
        view.amount = value ?? 0
      }

      Prop("localeIdentifier") { (view: GlassNumericAmountView, value: String?) in
        view.localeIdentifier = value ?? "en-US"
      }

      Prop("replayToken") { (view: GlassNumericAmountView, value: Int?) in
        view.replayToken = value ?? 0
      }
    }

    View(GlassTabBarView.self) {
      ViewName("GlassTabBar")

      Prop("tabs") { (view: GlassTabBarView, value: [GlassTabItemRecord]?) in
        view.tabs = value ?? []
      }

      Prop("selectedIndex") { (view: GlassTabBarView, value: Int?) in
        view.selectedIndex = value ?? 0
      }

      Prop("isDark") { (view: GlassTabBarView, value: Bool?) in
        view.isDark = value ?? true
      }

      Prop("compact") { (view: GlassTabBarView, value: Bool?) in
        view.compact = value ?? false
      }

      Events("onSelect")
    }
  }
}
