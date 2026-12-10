import ExpoModulesCore
import UIKit

struct GlassTabItemRecord: Record {
  @Field var id: String = ""
  @Field var label: String = ""
  @Field var symbol: String = "circle"
}

/// Floating liquid-glass tab bar — labels, compact-on-scroll, theme-aware chrome.
public final class GlassTabBarView: ExpoView {
  private enum Metrics {
    static let hMargin: CGFloat = 20
    static let inset: CGFloat = 4
    static let iconPoint: CGFloat = 19
    static let labelFont: CGFloat = 10
    /// Vertical padding around the bubble — keeps the same proportion when compact.
    static let bubblePad: CGFloat = 5

    static let expandedHeight: CGFloat = 62
    /// Slightly smaller only — hide labels, don't squash the chrome.
    static let compactHeight: CGFloat = 56

    static func bubbleHeight(compact: Bool) -> CGFloat {
      (compact ? compactHeight : expandedHeight) - bubblePad * 2
    }

    // Light stays a soft wash. Dark is an ink glass pill, selection a darker capsule.
    static let darkWash = UIColor(red: 0.05, green: 0.06, blue: 0.11, alpha: 0.84)
    static let lightWash = UIColor(red: 246 / 255, green: 245 / 255, blue: 241 / 255, alpha: 0.12)
    static let bubbleDark = UIColor(red: 0.01, green: 0.01, blue: 0.03, alpha: 0.78)
    static let bubbleLight = UIColor(white: 1, alpha: 0.75)
  }

  var tabs: [GlassTabItemRecord] = [] {
    didSet { rebuildTabs() }
  }

  var selectedIndex: Int = 0 {
    didSet {
      guard oldValue != selectedIndex, !isDraggingBubble else {
        if oldValue != selectedIndex { updateColors() }
        return
      }
      moveBubble(to: selectedIndex, animated: true)
      updateColors()
    }
  }

  var isDark = false {
    didSet {
      applyChrome()
      updateColors()
    }
  }

  var compact = false {
    didSet {
      guard oldValue != compact else { return }
      applyCompact(animated: true)
    }
  }

  let onSelect = EventDispatcher()

  private let barHost = UIView()
  private let barGlass = UIVisualEffectView()
  private let wash = UIView()
  private let bubbleGlass = UIVisualEffectView()
  private let bubbleWash = UIView()
  private let tabsStack = UIStackView()
  private var tabButtons: [UIButton] = []
  private var tabLabels: [String] = []

  private var rootHeight: NSLayoutConstraint!
  private var barHostHeight: NSLayoutConstraint!
  private var bubbleHeight: NSLayoutConstraint!
  private var bubbleLeading: NSLayoutConstraint!
  private var bubbleWidth: NSLayoutConstraint!

  private var didLayoutOnce = false
  private var isDraggingBubble = false

  public required init(appContext: AppContext? = nil) {
    super.init(appContext: appContext)
    setup()
    NotificationCenter.default.addObserver(self, selector: #selector(accessibilitySettingsChanged), name: UIAccessibility.reduceTransparencyStatusDidChangeNotification, object: nil)
  }

  deinit {
    NotificationCenter.default.removeObserver(self)
  }

  @objc private func accessibilitySettingsChanged() {
    applyChrome()
  }

  public override func layoutSubviews() {
    super.layoutSubviews()
    applyCapsuleCorners()
    if !didLayoutOnce, bounds.width > 1 {
      didLayoutOnce = true
      applyChrome()
      applyCompact(animated: false)
      moveBubble(to: selectedIndex, animated: false)
    } else if !isDraggingBubble {
      moveBubble(to: selectedIndex, animated: false)
    }
  }

  private func setup() {
    overrideUserInterfaceStyle = .light
    backgroundColor = .clear
    clipsToBounds = false
    isUserInteractionEnabled = true

    rootHeight = heightAnchor.constraint(equalToConstant: Metrics.expandedHeight)

    barHost.translatesAutoresizingMaskIntoConstraints = false
    barHost.backgroundColor = .clear
    barHost.clipsToBounds = true
    addSubview(barHost)

    barGlass.translatesAutoresizingMaskIntoConstraints = false
    barGlass.clipsToBounds = true
    barHost.addSubview(barGlass)

    wash.translatesAutoresizingMaskIntoConstraints = false
    wash.isUserInteractionEnabled = false
    barGlass.contentView.addSubview(wash)

    bubbleGlass.translatesAutoresizingMaskIntoConstraints = false
    bubbleGlass.clipsToBounds = true
    bubbleGlass.isUserInteractionEnabled = false
    barGlass.contentView.addSubview(bubbleGlass)

    bubbleWash.translatesAutoresizingMaskIntoConstraints = false
    bubbleWash.isUserInteractionEnabled = false
    bubbleGlass.contentView.addSubview(bubbleWash)

    tabsStack.axis = .horizontal
    tabsStack.distribution = .fillEqually
    tabsStack.alignment = .fill
    tabsStack.translatesAutoresizingMaskIntoConstraints = false
    barGlass.contentView.addSubview(tabsStack)

    barHostHeight = barHost.heightAnchor.constraint(equalToConstant: Metrics.expandedHeight)
    bubbleHeight = bubbleGlass.heightAnchor.constraint(equalToConstant: Metrics.bubbleHeight(compact: false))
    bubbleLeading = bubbleGlass.leadingAnchor.constraint(equalTo: barGlass.contentView.leadingAnchor)
    bubbleWidth = bubbleGlass.widthAnchor.constraint(equalToConstant: 64)

    NSLayoutConstraint.activate([
      rootHeight,

      barHost.leadingAnchor.constraint(equalTo: leadingAnchor, constant: Metrics.hMargin),
      barHost.trailingAnchor.constraint(equalTo: trailingAnchor, constant: -Metrics.hMargin),
      barHost.bottomAnchor.constraint(equalTo: bottomAnchor),
      barHostHeight,

      barGlass.leadingAnchor.constraint(equalTo: barHost.leadingAnchor),
      barGlass.trailingAnchor.constraint(equalTo: barHost.trailingAnchor),
      barGlass.topAnchor.constraint(equalTo: barHost.topAnchor),
      barGlass.bottomAnchor.constraint(equalTo: barHost.bottomAnchor),

      wash.leadingAnchor.constraint(equalTo: barGlass.contentView.leadingAnchor),
      wash.trailingAnchor.constraint(equalTo: barGlass.contentView.trailingAnchor),
      wash.topAnchor.constraint(equalTo: barGlass.contentView.topAnchor),
      wash.bottomAnchor.constraint(equalTo: barGlass.contentView.bottomAnchor),

      bubbleGlass.centerYAnchor.constraint(equalTo: barGlass.contentView.centerYAnchor),
      bubbleHeight,
      bubbleLeading,
      bubbleWidth,

      bubbleWash.leadingAnchor.constraint(equalTo: bubbleGlass.contentView.leadingAnchor),
      bubbleWash.trailingAnchor.constraint(equalTo: bubbleGlass.contentView.trailingAnchor),
      bubbleWash.topAnchor.constraint(equalTo: bubbleGlass.contentView.topAnchor),
      bubbleWash.bottomAnchor.constraint(equalTo: bubbleGlass.contentView.bottomAnchor),

      tabsStack.leadingAnchor.constraint(equalTo: barGlass.contentView.leadingAnchor, constant: Metrics.inset),
      tabsStack.trailingAnchor.constraint(equalTo: barGlass.contentView.trailingAnchor, constant: -Metrics.inset),
      tabsStack.topAnchor.constraint(equalTo: barGlass.contentView.topAnchor),
      tabsStack.bottomAnchor.constraint(equalTo: barGlass.contentView.bottomAnchor),
    ])

    let pan = UIPanGestureRecognizer(target: self, action: #selector(handlePan(_:)))
    pan.cancelsTouchesInView = false
    barHost.addGestureRecognizer(pan)

    let longPress = UILongPressGestureRecognizer(target: self, action: #selector(handlePress(_:)))
    longPress.minimumPressDuration = 0.05
    longPress.cancelsTouchesInView = false
    longPress.delegate = self
    barHost.addGestureRecognizer(longPress)
  }

  private func rebuildTabs() {
    tabsStack.arrangedSubviews.forEach {
      tabsStack.removeArrangedSubview($0)
      $0.removeFromSuperview()
    }
    tabButtons.removeAll()
    tabLabels = tabs.map(\.label)

    for (index, tab) in tabs.enumerated() {
      let button = makeTabButton(tab: tab, index: index)
      tabsStack.addArrangedSubview(button)
      tabButtons.append(button)
    }

    applyCompact(animated: false)
    setNeedsLayout()
    layoutIfNeeded()
    moveBubble(to: selectedIndex, animated: false)
    updateColors()
  }

  private func applyButtonLayout(_ config: inout UIButton.Configuration, title: String?) {
    config.imagePlacement = .top
    // Same icon size & spacing — only the label disappears in compact.
    config.imagePadding = compact ? 0 : 3
    if compact {
      config.contentInsets = NSDirectionalEdgeInsets(top: 0, leading: 0, bottom: 0, trailing: 0)
      config.title = nil
    } else {
      config.contentInsets = NSDirectionalEdgeInsets(top: 7, leading: 0, bottom: 5, trailing: 0)
      config.title = title
    }
  }

  private func makeTabButton(tab: GlassTabItemRecord, index: Int) -> UIButton {
    var config = UIButton.Configuration.plain()
    config.background.backgroundColor = .clear

    let symbolConfig = UIImage.SymbolConfiguration(pointSize: Metrics.iconPoint, weight: .medium)
    config.image = UIImage(systemName: tab.symbol, withConfiguration: symbolConfig)
    applyButtonLayout(&config, title: tab.label)
    config.titleTextAttributesTransformer = UIConfigurationTextAttributesTransformer { incoming in
      var outgoing = incoming
      outgoing.font = .systemFont(ofSize: Metrics.labelFont, weight: .medium)
      return outgoing
    }

    let button = UIButton(configuration: config)
    button.tag = index
    button.accessibilityLabel = tab.label
    button.addTarget(self, action: #selector(tabTapped(_:)), for: .touchUpInside)
    button.translatesAutoresizingMaskIntoConstraints = false
    return button
  }

  private func applyCompact(animated: Bool) {
    let barH = compact ? Metrics.compactHeight : Metrics.expandedHeight
    let bubH = Metrics.bubbleHeight(compact: compact)

    let updates = {
      self.rootHeight.constant = barH
      self.barHostHeight.constant = barH
      self.bubbleHeight.constant = bubH

      for (index, button) in self.tabButtons.enumerated() {
        var config = button.configuration ?? .plain()
        let label = index < self.tabLabels.count ? self.tabLabels[index] : nil
        self.applyButtonLayout(&config, title: label)
        button.configuration = config
      }

      self.layoutIfNeeded()
      self.applyCapsuleCorners()
      self.moveBubble(to: self.selectedIndex, animated: false)
      self.updateColors()
    }

    if animated && !UIAccessibility.isReduceMotionEnabled {
      UIView.animate(
        withDuration: 0.32,
        delay: 0,
        usingSpringWithDamping: 0.9,
        initialSpringVelocity: 0.4,
        options: [.allowUserInteraction, .beginFromCurrentState],
        animations: updates
      )
    } else {
      updates()
    }
  }

  @objc private func tabTapped(_ sender: UIButton) {
    guard !isDraggingBubble else { return }
    selectTab(at: sender.tag, haptic: true)
  }

  private func selectTab(at index: Int, haptic: Bool) {
    guard index >= 0, index < tabs.count else { return }
    if haptic {
      UISelectionFeedbackGenerator().selectionChanged()
    }
    if selectedIndex != index {
      selectedIndex = index
    } else {
      moveBubble(to: index, animated: true)
      updateColors()
    }
    onSelect(["index": index, "id": tabs[index].id])
  }

  // MARK: - Bubble geometry

  private func currentBubbleHeight() -> CGFloat {
    Metrics.bubbleHeight(compact: compact)
  }

  private func slotMetrics() -> (slot: CGFloat, width: CGFloat, originX: CGFloat)? {
    let count = CGFloat(tabButtons.count)
    guard count > 0 else { return nil }
    let content = max(barGlass.bounds.width - Metrics.inset * 2, 0)
    guard content > 0 else { return nil }
    let slot = content / count
    // Dark capsule fills the tab. Light bubble stays a touch tighter.
    let slack: CGFloat = isDark ? 8 : 2
    let cap: CGFloat = isDark ? 96 : 78
    let width = min(max(slot - slack, 56), cap)
    return (slot, width, Metrics.inset)
  }

  private func bubbleFrame(for index: Int) -> (x: CGFloat, width: CGFloat)? {
    guard let m = slotMetrics() else { return nil }
    let i = min(max(index, 0), max(tabButtons.count - 1, 0))
    let x = m.originX + CGFloat(i) * m.slot + (m.slot - m.width) / 2
    return (x, m.width)
  }

  private func indexForX(_ x: CGFloat) -> Int {
    guard let m = slotMetrics(), tabButtons.count > 0 else { return 0 }
    let local = x - m.originX
    let raw = Int(floor(local / m.slot))
    return min(max(raw, 0), tabButtons.count - 1)
  }

  private func moveBubble(to index: Int, animated: Bool) {
    guard let frame = bubbleFrame(for: index) else { return }
    let updates = {
      self.bubbleLeading.constant = frame.x
      self.bubbleWidth.constant = frame.width
      self.barGlass.layoutIfNeeded()
    }
    if animated {
      UIView.animate(
        withDuration: 0.42,
        delay: 0,
        usingSpringWithDamping: 0.78,
        initialSpringVelocity: 0.7,
        options: [.allowUserInteraction, .beginFromCurrentState],
        animations: updates
      )
    } else {
      updates()
    }
  }

  private func moveBubble(toX x: CGFloat, animated: Bool) {
    guard let m = slotMetrics() else { return }
    let minX = m.originX + (m.slot - m.width) / 2
    let maxX = m.originX + CGFloat(tabButtons.count - 1) * m.slot + (m.slot - m.width) / 2
    let clamped = min(max(x - m.width / 2, minX), maxX)

    let updates = {
      self.bubbleLeading.constant = clamped
      self.bubbleWidth.constant = m.width
      self.barGlass.layoutIfNeeded()
    }
    if animated {
      UIView.animate(withDuration: 0.12, delay: 0, options: [.beginFromCurrentState, .allowUserInteraction], animations: updates)
    } else {
      updates()
    }
  }

  // MARK: - Gestures

  @objc private func handlePan(_ gesture: UIPanGestureRecognizer) {
    let x = gesture.location(in: barGlass.contentView).x
    let translation = abs(gesture.translation(in: barHost).x)

    switch gesture.state {
    case .began:
      break
    case .changed:
      guard translation > 6 || isDraggingBubble else { return }
      if !isDraggingBubble {
        isDraggingBubble = true
        pulseBubble(pressed: true)
      }
      moveBubble(toX: x, animated: false)
      let idx = indexForX(x)
      if idx != selectedIndex {
        UISelectionFeedbackGenerator().selectionChanged()
        selectedIndex = idx
        updateColors()
      }
    case .ended, .cancelled, .failed:
      guard isDraggingBubble else { return }
      let idx = indexForX(x)
      isDraggingBubble = false
      pulseBubble(pressed: false)
      pulseBar(pressed: false)
      selectTab(at: idx, haptic: false)
    default:
      break
    }
  }

  @objc private func handlePress(_ gesture: UILongPressGestureRecognizer) {
    switch gesture.state {
    case .began:
      pulseBubble(pressed: true)
      pulseBar(pressed: true)
    case .ended, .cancelled, .failed:
      if !isDraggingBubble {
        pulseBubble(pressed: false)
        pulseBar(pressed: false)
      }
    default:
      break
    }
  }

  private func pulseBubble(pressed: Bool) {
    guard !UIAccessibility.isReduceMotionEnabled else { return }
    let scale: CGFloat = pressed ? 0.94 : 1
    UIView.animate(
      withDuration: pressed ? 0.12 : 0.28,
      delay: 0,
      usingSpringWithDamping: 0.7,
      initialSpringVelocity: 0.4,
      options: [.allowUserInteraction, .beginFromCurrentState]
    ) {
      self.bubbleGlass.transform = CGAffineTransform(scaleX: scale, y: scale)
    }
  }

  private func pulseBar(pressed: Bool) {
    guard !UIAccessibility.isReduceMotionEnabled else { return }
    let scale: CGFloat = pressed ? 0.985 : 1
    UIView.animate(
      withDuration: pressed ? 0.12 : 0.3,
      delay: 0,
      usingSpringWithDamping: 0.85,
      initialSpringVelocity: 0.3,
      options: [.allowUserInteraction, .beginFromCurrentState]
    ) {
      self.barHost.transform = CGAffineTransform(scaleX: scale, y: scale)
    }
  }

  // MARK: - Chrome

  private func updateColors() {
    let active = isDark ? UIColor.white : UIColor(white: 20 / 255, alpha: 1)
    let muted = isDark
      ? UIColor.white.withAlphaComponent(0.92)
      : UIColor(red: 111 / 255, green: 108 / 255, blue: 102 / 255, alpha: 1)

    for (index, button) in tabButtons.enumerated() {
      var config = button.configuration ?? .plain()
      config.baseForegroundColor = index == selectedIndex ? active : muted
      if index == selectedIndex {
        config.titleTextAttributesTransformer = UIConfigurationTextAttributesTransformer { incoming in
          var outgoing = incoming
          outgoing.font = .systemFont(ofSize: Metrics.labelFont, weight: .semibold)
          return outgoing
        }
      } else {
        config.titleTextAttributesTransformer = UIConfigurationTextAttributesTransformer { incoming in
          var outgoing = incoming
          outgoing.font = .systemFont(ofSize: Metrics.labelFont, weight: .medium)
          return outgoing
        }
      }
      button.configuration = config
      button.accessibilityTraits = index == selectedIndex ? [.button, .selected] : [.button]
    }
  }

  private func applyChrome() {
    if UIAccessibility.isReduceTransparencyEnabled {
      barGlass.effect = nil
      bubbleGlass.effect = nil
      wash.backgroundColor = UIColor(red: 246 / 255, green: 245 / 255, blue: 241 / 255, alpha: 1)
      bubbleWash.backgroundColor = .white
      return
    }
    wash.backgroundColor = isDark ? Metrics.darkWash : Metrics.lightWash
    bubbleWash.backgroundColor = isDark ? Metrics.bubbleDark : Metrics.bubbleLight
    barHost.layer.borderWidth = isDark ? 0.6 : 0
    barHost.layer.borderColor = UIColor.white.withAlphaComponent(0.22).cgColor

    #if compiler(>=6.2)
    if #available(iOS 26.0, *) {
      let barEffect = UIGlassEffect(style: .regular)
      barEffect.isInteractive = true
      barGlass.effect = barEffect

      if isDark {
        // Dark selection is a solid capsule, not a bright lens.
        bubbleGlass.effect = nil
      } else {
        let bubbleEffect = UIGlassEffect(style: .clear)
        bubbleEffect.isInteractive = true
        bubbleGlass.effect = bubbleEffect
      }
      return
    }
    #endif

    barGlass.effect = UIBlurEffect(style: isDark ? .systemChromeMaterialDark : .systemChromeMaterialLight)
    bubbleGlass.effect = isDark
      ? nil
      : UIBlurEffect(style: .systemUltraThinMaterialLight)
  }

  private func applyCapsuleCorners() {
    let barH = compact ? Metrics.compactHeight : Metrics.expandedHeight
    let bubH = currentBubbleHeight()
    let barR = barH / 2
    let bubbleR = bubH / 2

    #if compiler(>=6.2)
    if #available(iOS 26.0, *) {
      let br = UICornerRadius(floatLiteral: barR)
      barHost.cornerConfiguration = .corners(
        topLeftRadius: br, topRightRadius: br, bottomLeftRadius: br, bottomRightRadius: br
      )
      barGlass.cornerConfiguration = .corners(
        topLeftRadius: br, topRightRadius: br, bottomLeftRadius: br, bottomRightRadius: br
      )
      let bub = UICornerRadius(floatLiteral: bubbleR)
      bubbleGlass.cornerConfiguration = .corners(
        topLeftRadius: bub, topRightRadius: bub, bottomLeftRadius: bub, bottomRightRadius: bub
      )
      return
    }
    #endif

    for view in [barHost, barGlass] {
      view.layer.cornerRadius = barR
      view.layer.cornerCurve = .continuous
      view.layer.masksToBounds = true
    }
    bubbleGlass.layer.cornerRadius = bubbleR
    bubbleGlass.layer.cornerCurve = .continuous
    bubbleGlass.layer.masksToBounds = true
  }
}

extension GlassTabBarView: UIGestureRecognizerDelegate {
  public func gestureRecognizer(
    _ gestureRecognizer: UIGestureRecognizer,
    shouldRecognizeSimultaneouslyWith otherGestureRecognizer: UIGestureRecognizer
  ) -> Bool {
    true
  }
}
