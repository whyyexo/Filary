import ExpoModulesCore
import SwiftUI
import UIKit

struct FilterOptionRecord: Record {
  @Field var id: String
  @Field var label: String
}

struct FilterSectionRecord: Record {
  @Field var label: String
  @Field var options: [FilterOptionRecord]
  @Field var selectedId: String
}

struct SimpleOptionRecord: Record {
  @Field var id: String
  @Field var label: String
}

private enum DropdownEnterAnimation {
  static let drift: CGFloat = 10
  static let hiddenScale: CGFloat = 0.97
  static let duration: TimeInterval = 0.28

  static func hiddenTransform(opensAbove: Bool) -> CGAffineTransform {
    let y = opensAbove ? -drift : drift
    return CGAffineTransform(translationX: 0, y: y).scaledBy(x: hiddenScale, y: hiddenScale)
  }
}

/// Menu dropdown liquid glass — flotte au-dessus de la navbar (style Whop).
public final class GlassMenuView: ExpoView {
  private enum Metrics {
    static let rowHeight: CGFloat = 52
    static let iconSize: CGFloat = 36
    static let hPad: CGFloat = 14
    static let vPad: CGFloat = 10
    static let cornerRadius: CGFloat = 28
    static let animDuration: TimeInterval = 0.32
  }

  var items: [String] = [] { didSet { rebuildMenu() } }
  var isVisible = false { didSet { if oldValue != isVisible { applyVisibility(animated: true) } } }

  let onItemPress = EventDispatcher()

  private let glassHost = UIVisualEffectView()
  private let menuStack = UIStackView()
  private var heightConstraint: NSLayoutConstraint!
  private var glassReady = false

  public required init(appContext: AppContext? = nil) {
    super.init(appContext: appContext)
    setup()
  }

  public override func layoutSubviews() {
    super.layoutSubviews()
    if !glassReady {
      glassReady = true
      applyGlassEffect()
      if isVisible { applyVisibility(animated: false) }
    }
    updateCorners()
  }

  private func setup() {
    clipsToBounds = false
    backgroundColor = .clear
    isUserInteractionEnabled = false
    alpha = 0

    glassHost.translatesAutoresizingMaskIntoConstraints = false
    glassHost.clipsToBounds = true
    glassHost.layer.shadowColor = UIColor.black.cgColor
    glassHost.layer.shadowOpacity = 0.12
    glassHost.layer.shadowRadius = 20
    glassHost.layer.shadowOffset = CGSize(width: 0, height: 8)
    addSubview(glassHost)

    menuStack.axis = .vertical
    menuStack.spacing = 2
    menuStack.translatesAutoresizingMaskIntoConstraints = false
    glassHost.contentView.addSubview(menuStack)

    heightConstraint = heightAnchor.constraint(equalToConstant: menuHeight())

    NSLayoutConstraint.activate([
      heightConstraint,
      glassHost.leadingAnchor.constraint(equalTo: leadingAnchor),
      glassHost.trailingAnchor.constraint(equalTo: trailingAnchor),
      glassHost.topAnchor.constraint(equalTo: topAnchor),
      glassHost.bottomAnchor.constraint(equalTo: bottomAnchor),
      menuStack.leadingAnchor.constraint(equalTo: glassHost.contentView.leadingAnchor, constant: Metrics.hPad),
      menuStack.trailingAnchor.constraint(equalTo: glassHost.contentView.trailingAnchor, constant: -Metrics.hPad),
      menuStack.topAnchor.constraint(equalTo: glassHost.contentView.topAnchor, constant: Metrics.vPad),
      menuStack.bottomAnchor.constraint(equalTo: glassHost.contentView.bottomAnchor, constant: -Metrics.vPad),
    ])

    rebuildMenu()
  }

  private func rebuildMenu() {
    menuStack.arrangedSubviews.forEach { view in
      menuStack.removeArrangedSubview(view)
      view.removeFromSuperview()
    }

    let symbols = ["person.badge.plus", "person.2.crop.square.stack", "folder.badge.plus"]

    for (index, title) in items.enumerated() {
      let row = makeRow(title: title, symbol: symbols[safe: index] ?? "circle", tag: index)
      menuStack.addArrangedSubview(row)
    }

    heightConstraint.constant = menuHeight()
  }

  private func makeRow(title: String, symbol: String, tag: Int) -> UIButton {
    let button = UIButton(type: .system)
    button.translatesAutoresizingMaskIntoConstraints = false
    button.heightAnchor.constraint(equalToConstant: Metrics.rowHeight).isActive = true
    button.tag = tag
    button.addTarget(self, action: #selector(itemTapped(_:)), for: .touchUpInside)

    let iconBg = UIView()
    iconBg.translatesAutoresizingMaskIntoConstraints = false
    iconBg.backgroundColor = UIColor.secondarySystemFill
    iconBg.layer.cornerRadius = 10
    iconBg.isUserInteractionEnabled = false

    let config = UIImage.SymbolConfiguration(pointSize: 16, weight: .medium)
    let icon = UIImageView(image: UIImage(systemName: symbol, withConfiguration: config))
    icon.translatesAutoresizingMaskIntoConstraints = false
    icon.tintColor = UIColor.label
    icon.contentMode = .scaleAspectFit
    icon.isUserInteractionEnabled = false
    iconBg.addSubview(icon)

    let label = UILabel()
    label.translatesAutoresizingMaskIntoConstraints = false
    label.text = title
    label.font = .systemFont(ofSize: 17, weight: .medium)
    label.textColor = UIColor.label
    label.isUserInteractionEnabled = false

    button.addSubview(iconBg)
    button.addSubview(label)

    NSLayoutConstraint.activate([
      iconBg.leadingAnchor.constraint(equalTo: button.leadingAnchor, constant: 4),
      iconBg.centerYAnchor.constraint(equalTo: button.centerYAnchor),
      iconBg.widthAnchor.constraint(equalToConstant: Metrics.iconSize),
      iconBg.heightAnchor.constraint(equalToConstant: Metrics.iconSize),
      icon.centerXAnchor.constraint(equalTo: iconBg.centerXAnchor),
      icon.centerYAnchor.constraint(equalTo: iconBg.centerYAnchor),
      label.leadingAnchor.constraint(equalTo: iconBg.trailingAnchor, constant: 14),
      label.trailingAnchor.constraint(lessThanOrEqualTo: button.trailingAnchor, constant: -4),
      label.centerYAnchor.constraint(equalTo: button.centerYAnchor),
    ])

    return button
  }

  private func menuHeight() -> CGFloat {
    CGFloat(items.count) * Metrics.rowHeight
      + CGFloat(max(items.count - 1, 0)) * menuStack.spacing
      + Metrics.vPad * 2
  }

  @objc private func itemTapped(_ sender: UIButton) {
    UIImpactFeedbackGenerator(style: .light).impactOccurred()
    onItemPress(["index": sender.tag])
  }

  private func applyVisibility(animated: Bool) {
    let show = isVisible
    isUserInteractionEnabled = show

    let hiddenTransform = CGAffineTransform(translationX: 0, y: 14).scaledBy(x: 0.96, y: 0.96)

    let updates = {
      self.alpha = show ? 1 : 0
      self.transform = show ? .identity : hiddenTransform
    }

    if animated {
      UIView.animate(
        withDuration: Metrics.animDuration,
        delay: 0,
        usingSpringWithDamping: 0.86,
        initialSpringVelocity: 0.4,
        options: [.allowUserInteraction, .beginFromCurrentState],
        animations: updates
      )
    } else {
      updates()
    }
  }

  private func applyGlassEffect() {
    #if compiler(>=6.2)
    if #available(iOS 26.0, *) {
      let effect = UIGlassEffect(style: .regular)
      effect.isInteractive = true
      glassHost.effect = effect
      return
    }
    #endif
    glassHost.effect = UIBlurEffect(style: .systemThinMaterialLight)
    glassHost.layer.cornerRadius = Metrics.cornerRadius
  }

  private func updateCorners() {
    #if compiler(>=6.2)
    if #available(iOS 26.0, *) {
      let corner = UICornerRadius(floatLiteral: Metrics.cornerRadius)
      glassHost.cornerConfiguration = .corners(
        topLeftRadius: corner,
        topRightRadius: corner,
        bottomLeftRadius: corner,
        bottomRightRadius: corner
      )
      return
    }
    #endif
    glassHost.layer.cornerRadius = Metrics.cornerRadius
  }
}

private extension Array {
  subscript(safe index: Int) -> Element? {
    indices.contains(index) ? self[index] : nil
  }
}

/// Menu filtre liquid glass natif — s'ouvre vers le haut avec animation iOS.
public final class GlassFilterMenuView: ExpoView {
  private enum Metrics {
    static let rowHeight: CGFloat = 40
    static let viewAllHeight: CGFloat = 40
    static let sectionLabelHeight: CGFloat = 26
    static let hPad: CGFloat = 16
    static let vPad: CGFloat = 4
    static let cornerRadius: CGFloat = 16
    static let animDuration: TimeInterval = 0.44
    static let checkWidth: CGFloat = 32
  }

  var sections: [FilterSectionRecord] = [] { didSet { rebuildMenu() } }
  var viewAllLabel: String = "View all" { didSet { rebuildMenu() } }
  var opensAbove: Bool = true { didSet { if oldValue != opensAbove, isVisible { applyVisibility(animated: false) } } }
  var isVisible = false { didSet { if oldValue != isVisible { applyVisibility(animated: true) } } }

  let onViewAll = EventDispatcher()
  let onSelect = EventDispatcher()

  private let glassHost = UIVisualEffectView()
  private let menuStack = UIStackView()
  private var heightConstraint: NSLayoutConstraint!
  private var glassReady = false

  public required init(appContext: AppContext? = nil) {
    super.init(appContext: appContext)
    setup()
  }

  public override func layoutSubviews() {
    super.layoutSubviews()
    if !glassReady {
      glassReady = true
      applyGlassEffect()
      if isVisible { applyVisibility(animated: false) }
    }
    updateCorners()
  }

  private func setup() {
    clipsToBounds = false
    backgroundColor = .clear
    isUserInteractionEnabled = false
    alpha = 0

    glassHost.translatesAutoresizingMaskIntoConstraints = false
    glassHost.clipsToBounds = true
    glassHost.layer.shadowColor = UIColor.black.cgColor
    glassHost.layer.shadowOpacity = 0.12
    glassHost.layer.shadowRadius = 20
    glassHost.layer.shadowOffset = CGSize(width: 0, height: -4)
    addSubview(glassHost)

    menuStack.axis = .vertical
    menuStack.spacing = 0
    menuStack.translatesAutoresizingMaskIntoConstraints = false
    glassHost.contentView.addSubview(menuStack)

    heightConstraint = heightAnchor.constraint(equalToConstant: menuHeight())

    NSLayoutConstraint.activate([
      heightConstraint,
      glassHost.leadingAnchor.constraint(equalTo: leadingAnchor),
      glassHost.trailingAnchor.constraint(equalTo: trailingAnchor),
      glassHost.topAnchor.constraint(equalTo: topAnchor),
      glassHost.bottomAnchor.constraint(equalTo: bottomAnchor),
      menuStack.leadingAnchor.constraint(equalTo: glassHost.contentView.leadingAnchor),
      menuStack.trailingAnchor.constraint(equalTo: glassHost.contentView.trailingAnchor),
      menuStack.topAnchor.constraint(equalTo: glassHost.contentView.topAnchor, constant: Metrics.vPad),
      menuStack.bottomAnchor.constraint(equalTo: glassHost.contentView.bottomAnchor, constant: -Metrics.vPad),
    ])

    rebuildMenu()
  }

  private func rebuildMenu() {
    menuStack.arrangedSubviews.forEach { view in
      menuStack.removeArrangedSubview(view)
      view.removeFromSuperview()
    }

    let viewAllButton = makeTextRow(title: viewAllLabel, font: .systemFont(ofSize: 15, weight: .semibold)) { [weak self] in
      self?.onViewAll([:])
    }
    menuStack.addArrangedSubview(viewAllButton)

    for (sectionIndex, section) in sections.enumerated() {
      menuStack.addArrangedSubview(makeDivider())
      menuStack.addArrangedSubview(makeSectionLabel(section.label))

      for option in section.options {
        let selected = option.id == section.selectedId
        let row = makeOptionRow(
          title: option.label,
          selected: selected,
          sectionIndex: sectionIndex,
          optionId: option.id
        )
        menuStack.addArrangedSubview(row)
      }
    }

    heightConstraint?.constant = menuHeight()
  }

  private func makeDivider() -> UIView {
    let wrap = UIView()
    wrap.translatesAutoresizingMaskIntoConstraints = false
    let line = UIView()
    line.translatesAutoresizingMaskIntoConstraints = false
    line.backgroundColor = UIColor.separator.withAlphaComponent(0.35)
    wrap.addSubview(line)
    NSLayoutConstraint.activate([
      wrap.heightAnchor.constraint(equalToConstant: 9),
      line.leadingAnchor.constraint(equalTo: wrap.leadingAnchor, constant: 12),
      line.trailingAnchor.constraint(equalTo: wrap.trailingAnchor, constant: -12),
      line.centerYAnchor.constraint(equalTo: wrap.centerYAnchor),
      line.heightAnchor.constraint(equalToConstant: 1.0 / UIScreen.main.scale),
    ])
    return wrap
  }

  private func makeSectionLabel(_ text: String) -> UIView {
    let label = UILabel()
    label.translatesAutoresizingMaskIntoConstraints = false
    label.text = text
    label.font = .systemFont(ofSize: 12, weight: .regular)
    label.textColor = UIColor.secondaryLabel
    label.heightAnchor.constraint(equalToConstant: Metrics.sectionLabelHeight).isActive = true

    let wrap = UIView()
    wrap.addSubview(label)
    NSLayoutConstraint.activate([
      label.leadingAnchor.constraint(equalTo: wrap.leadingAnchor, constant: Metrics.hPad),
      label.trailingAnchor.constraint(equalTo: wrap.trailingAnchor, constant: -Metrics.hPad),
      label.topAnchor.constraint(equalTo: wrap.topAnchor, constant: 4),
      label.bottomAnchor.constraint(equalTo: wrap.bottomAnchor),
    ])
    return wrap
  }

  private func makeTextRow(title: String, font: UIFont, action: @escaping () -> Void) -> UIButton {
    let button = UIButton(type: .system)
    button.translatesAutoresizingMaskIntoConstraints = false
    button.heightAnchor.constraint(equalToConstant: Metrics.viewAllHeight).isActive = true
    button.contentHorizontalAlignment = .left
    button.titleLabel?.font = font
    button.setTitle(title, for: .normal)
    button.setTitleColor(UIColor.label, for: .normal)
    button.contentEdgeInsets = UIEdgeInsets(top: 0, left: Metrics.hPad, bottom: 0, right: Metrics.hPad)
    button.addAction(UIAction { _ in
      UIImpactFeedbackGenerator(style: .light).impactOccurred()
      action()
    }, for: .touchUpInside)
    return button
  }

  private func makeOptionRow(title: String, selected: Bool, sectionIndex: Int, optionId: String) -> UIButton {
    let button = UIButton(type: .system)
    button.translatesAutoresizingMaskIntoConstraints = false
    button.heightAnchor.constraint(equalToConstant: Metrics.rowHeight).isActive = true
    button.addAction(UIAction { [weak self] _ in
      UIImpactFeedbackGenerator(style: .light).impactOccurred()
      self?.onSelect(["sectionIndex": sectionIndex, "optionId": optionId])
    }, for: .touchUpInside)

    let check = UILabel()
    check.translatesAutoresizingMaskIntoConstraints = false
    check.text = selected ? "✓" : ""
    check.font = .systemFont(ofSize: 13, weight: .semibold)
    check.textColor = UIColor.label
    check.textAlignment = .center
    check.isUserInteractionEnabled = false

    let label = UILabel()
    label.translatesAutoresizingMaskIntoConstraints = false
    label.text = title
    label.font = .systemFont(ofSize: 15, weight: selected ? .semibold : .regular)
    label.textColor = selected ? UIColor.label : UIColor.secondaryLabel
    label.isUserInteractionEnabled = false

    button.addSubview(check)
    button.addSubview(label)

    NSLayoutConstraint.activate([
      check.leadingAnchor.constraint(equalTo: button.leadingAnchor),
      check.centerYAnchor.constraint(equalTo: button.centerYAnchor),
      check.widthAnchor.constraint(equalToConstant: Metrics.checkWidth),
      label.leadingAnchor.constraint(equalTo: check.trailingAnchor),
      label.trailingAnchor.constraint(equalTo: button.trailingAnchor, constant: -Metrics.hPad),
      label.centerYAnchor.constraint(equalTo: button.centerYAnchor),
    ])

    return button
  }

  private func menuHeight() -> CGFloat {
    var height = Metrics.vPad * 2 + Metrics.viewAllHeight
    guard !sections.isEmpty else { return height }

    for section in sections {
      height += 9
      height += Metrics.sectionLabelHeight + 4
      height += CGFloat(section.options.count) * Metrics.rowHeight
    }
    return height
  }

  private func hiddenTransform() -> CGAffineTransform {
    DropdownEnterAnimation.hiddenTransform(opensAbove: opensAbove)
  }

  private func applyVisibility(animated: Bool) {
    let show = isVisible
    isUserInteractionEnabled = show

    let hiddenTransform = hiddenTransform()

    let updates = {
      self.alpha = show ? 1 : 0
      self.transform = show ? .identity : hiddenTransform
    }

    if animated {
      UIView.animate(
        withDuration: DropdownEnterAnimation.duration,
        delay: 0,
        options: [.curveEaseOut, .allowUserInteraction, .beginFromCurrentState],
        animations: updates
      )
    } else {
      updates()
    }
  }

  private func applyGlassEffect() {
    #if compiler(>=6.2)
    if #available(iOS 26.0, *) {
      let effect = UIGlassEffect(style: .regular)
      effect.isInteractive = true
      glassHost.effect = effect
      return
    }
    #endif
    glassHost.effect = UIBlurEffect(style: .systemThinMaterialLight)
    glassHost.layer.cornerRadius = Metrics.cornerRadius
  }

  private func updateCorners() {
    #if compiler(>=6.2)
    if #available(iOS 26.0, *) {
      let corner = UICornerRadius(floatLiteral: Metrics.cornerRadius)
      glassHost.cornerConfiguration = .corners(
        topLeftRadius: corner,
        topRightRadius: corner,
        bottomLeftRadius: corner,
        bottomRightRadius: corner
      )
      return
    }
    #endif
    glassHost.layer.cornerRadius = Metrics.cornerRadius
  }
}

/// Menu liste simple liquid glass — s'ouvre sous le trigger (ex. période 1M).
public final class GlassSimpleMenuView: ExpoView {
  private enum Metrics {
    static let rowHeight: CGFloat = 40
    static let vPad: CGFloat = 4
    static let cornerRadius: CGFloat = 16
  }

  var options: [SimpleOptionRecord] = [] { didSet { rebuildMenu() } }
  var selectedId: String = "" { didSet { rebuildMenu() } }
  var opensAbove: Bool = false { didSet { if oldValue != opensAbove, isVisible { applyVisibility(animated: false) } } }
  var isVisible = false { didSet { if oldValue != isVisible { applyVisibility(animated: true) } } }

  let onSelect = EventDispatcher()

  private let glassHost = UIVisualEffectView()
  private let menuStack = UIStackView()
  private var heightConstraint: NSLayoutConstraint!
  private var glassReady = false

  public required init(appContext: AppContext? = nil) {
    super.init(appContext: appContext)
    setup()
  }

  public override func layoutSubviews() {
    super.layoutSubviews()
    if !glassReady {
      glassReady = true
      applyGlassEffect()
      if isVisible { applyVisibility(animated: false) }
    }
    updateCorners()
  }

  private func setup() {
    clipsToBounds = false
    backgroundColor = .clear
    isUserInteractionEnabled = false
    alpha = 0

    glassHost.translatesAutoresizingMaskIntoConstraints = false
    glassHost.clipsToBounds = true
    glassHost.layer.shadowColor = UIColor.black.cgColor
    glassHost.layer.shadowOpacity = 0.12
    glassHost.layer.shadowRadius = 20
    glassHost.layer.shadowOffset = CGSize(width: 0, height: 8)
    addSubview(glassHost)

    menuStack.axis = .vertical
    menuStack.spacing = 0
    menuStack.translatesAutoresizingMaskIntoConstraints = false
    glassHost.contentView.addSubview(menuStack)

    heightConstraint = heightAnchor.constraint(equalToConstant: menuHeight())

    NSLayoutConstraint.activate([
      heightConstraint,
      glassHost.leadingAnchor.constraint(equalTo: leadingAnchor),
      glassHost.trailingAnchor.constraint(equalTo: trailingAnchor),
      glassHost.topAnchor.constraint(equalTo: topAnchor),
      glassHost.bottomAnchor.constraint(equalTo: bottomAnchor),
      menuStack.leadingAnchor.constraint(equalTo: glassHost.contentView.leadingAnchor),
      menuStack.trailingAnchor.constraint(equalTo: glassHost.contentView.trailingAnchor),
      menuStack.topAnchor.constraint(equalTo: glassHost.contentView.topAnchor, constant: Metrics.vPad),
      menuStack.bottomAnchor.constraint(equalTo: glassHost.contentView.bottomAnchor, constant: -Metrics.vPad),
    ])

    rebuildMenu()
  }

  private func rebuildMenu() {
    menuStack.arrangedSubviews.forEach { view in
      menuStack.removeArrangedSubview(view)
      view.removeFromSuperview()
    }

    for option in options {
      menuStack.addArrangedSubview(makeOptionRow(option: option))
    }

    heightConstraint?.constant = menuHeight()
  }

  private func makeOptionRow(option: SimpleOptionRecord) -> UIButton {
    let selected = option.id == selectedId
    let button = UIButton(type: .system)
    button.translatesAutoresizingMaskIntoConstraints = false
    button.heightAnchor.constraint(equalToConstant: Metrics.rowHeight).isActive = true
    button.addAction(UIAction { [weak self] _ in
      UIImpactFeedbackGenerator(style: .light).impactOccurred()
      self?.onSelect(["optionId": option.id])
    }, for: .touchUpInside)

    let pill = UIView()
    pill.translatesAutoresizingMaskIntoConstraints = false
    pill.backgroundColor = selected ? UIColor.label.withAlphaComponent(0.08) : .clear
    pill.layer.cornerRadius = 8
    pill.isUserInteractionEnabled = false

    let label = UILabel()
    label.translatesAutoresizingMaskIntoConstraints = false
    label.text = option.label
    label.font = .systemFont(ofSize: 13, weight: selected ? .semibold : .medium)
    label.textColor = selected ? UIColor.label : UIColor.secondaryLabel
    label.textAlignment = .center
    label.isUserInteractionEnabled = false

    button.addSubview(pill)
    button.addSubview(label)

    NSLayoutConstraint.activate([
      pill.leadingAnchor.constraint(equalTo: button.leadingAnchor, constant: 4),
      pill.trailingAnchor.constraint(equalTo: button.trailingAnchor, constant: -4),
      pill.topAnchor.constraint(equalTo: button.topAnchor),
      pill.bottomAnchor.constraint(equalTo: button.bottomAnchor),
      label.leadingAnchor.constraint(equalTo: button.leadingAnchor),
      label.trailingAnchor.constraint(equalTo: button.trailingAnchor),
      label.centerYAnchor.constraint(equalTo: button.centerYAnchor),
    ])

    return button
  }

  private func menuHeight() -> CGFloat {
    Metrics.vPad * 2 + CGFloat(options.count) * Metrics.rowHeight
  }

  private func hiddenTransform() -> CGAffineTransform {
    DropdownEnterAnimation.hiddenTransform(opensAbove: opensAbove)
  }

  private func applyVisibility(animated: Bool) {
    let show = isVisible
    isUserInteractionEnabled = show

    let hiddenTransform = hiddenTransform()

    let updates = {
      self.alpha = show ? 1 : 0
      self.transform = show ? .identity : hiddenTransform
    }

    if animated {
      UIView.animate(
        withDuration: DropdownEnterAnimation.duration,
        delay: 0,
        options: [.curveEaseOut, .allowUserInteraction, .beginFromCurrentState],
        animations: updates
      )
    } else {
      updates()
    }
  }

  private func applyGlassEffect() {
    #if compiler(>=6.2)
    if #available(iOS 26.0, *) {
      let effect = UIGlassEffect(style: .regular)
      effect.isInteractive = true
      glassHost.effect = effect
      return
    }
    #endif
    glassHost.effect = UIBlurEffect(style: .systemThinMaterialLight)
    glassHost.layer.cornerRadius = Metrics.cornerRadius
  }

  private func updateCorners() {
    #if compiler(>=6.2)
    if #available(iOS 26.0, *) {
      let corner = UICornerRadius(floatLiteral: Metrics.cornerRadius)
      glassHost.cornerConfiguration = .corners(
        topLeftRadius: corner,
        topRightRadius: corner,
        bottomLeftRadius: corner,
        bottomRightRadius: corner
      )
      return
    }
    #endif
    glassHost.layer.cornerRadius = Metrics.cornerRadius
  }
}

@available(iOS 17.0, *)
private enum NumericAmountMetrics {
  static let amountSize: CGFloat = 38
  static let badgeFontSize: CGFloat = 11
  static let stackSpacing: CGFloat = 6
}

@available(iOS 17.0, *)
private final class NumericAmountModel: ObservableObject {
  @Published var currencyCode: String = "USD"
  @Published var currencySymbol: String = "$"
  @Published var symbolPosition: String = "prefix"
  @Published var displayedAmount: Double = 0
  @Published var targetAmount: Double = 0
  @Published var localeIdentifier: String = "en-US"

  func formatAmount(_ value: Double) -> String {
    let formatter = NumberFormatter()
    formatter.numberStyle = .decimal
    formatter.locale = Locale(identifier: localeIdentifier)
    let isWhole = abs(value.truncatingRemainder(dividingBy: 1)) < 0.0001
    formatter.maximumFractionDigits = isWhole ? 0 : 2
    formatter.minimumFractionDigits = isWhole ? 0 : 2
    return formatter.string(from: NSNumber(value: value)) ?? "0"
  }

  func amountTrackWidth() -> CGFloat {
    let text = displayText(for: targetAmount)
    let font = UIFont.systemFont(ofSize: NumericAmountMetrics.amountSize, weight: .semibold)
    return ceil((text as NSString).size(withAttributes: [.font: font]).width)
  }

  func displayText(for value: Double) -> String {
    let amount = formatAmount(value)
    if symbolPosition == "suffix" {
      return "\(amount)\(currencySymbol)"
    }
    return "\(currencySymbol)\(amount)"
  }

  func playEnter() {
    displayedAmount = 0
    withAnimation(.smooth(duration: 1.18)) {
      displayedAmount = targetAmount
    }
  }

  func animateToTarget() {
    withAnimation(.smooth(duration: 0.72)) {
      displayedAmount = targetAmount
    }
  }
}

@available(iOS 17.0, *)
private struct CurrencyBadgeView: View {
  let currencyCode: String

  var body: some View {
    HStack(spacing: 5) {
      FlagIconView(currencyCode: currencyCode)
      Text(currencyCode)
        .font(.system(size: NumericAmountMetrics.badgeFontSize, weight: .semibold))
        .foregroundStyle(Color.secondary)
    }
    .padding(.horizontal, 8)
    .padding(.vertical, 4)
    .background(
      Capsule()
        .strokeBorder(Color.secondary.opacity(0.18), lineWidth: 0.5)
        .background(Capsule().fill(Color(uiColor: .systemBackground)))
    )
  }
}

@available(iOS 17.0, *)
private struct FlagIconView: View {
  let currencyCode: String

  var body: some View {
    ZStack {
      RoundedRectangle(cornerRadius: 3, style: .continuous)
        .fill(flagFill)
      if currencyCode.uppercased() == "CAD" {
        HStack(spacing: 0) {
          Rectangle().fill(Color(red: 0.84, green: 0.17, blue: 0.12)).frame(width: 4)
          Rectangle().fill(Color.white).frame(width: 8)
          Rectangle().fill(Color(red: 0.84, green: 0.17, blue: 0.12)).frame(width: 4)
        }
        Image(systemName: "leaf.fill")
          .font(.system(size: 5))
          .foregroundStyle(Color(red: 0.84, green: 0.17, blue: 0.12))
      } else if currencyCode.uppercased() == "USD" {
        Rectangle().fill(Color(red: 0.7, green: 0.13, blue: 0.2))
      }
    }
    .frame(width: 16, height: 11)
    .clipShape(RoundedRectangle(cornerRadius: 3, style: .continuous))
  }

  private var flagFill: Color {
    switch currencyCode.uppercased() {
    case "EUR":
      return Color(red: 0, green: 0.2, blue: 0.6)
    case "GBP":
      return Color(red: 0, green: 0.13, blue: 0.4)
    default:
      return Color.secondary.opacity(0.25)
    }
  }
}

@available(iOS 17.0, *)
private struct NumericAmountContent: View {
  @ObservedObject var model: NumericAmountModel

  var body: some View {
    Text(model.displayText(for: model.displayedAmount))
      .font(.system(size: NumericAmountMetrics.amountSize, weight: .semibold))
      .foregroundStyle(Color.primary)
      .monospacedDigit()
      .contentTransition(.numericText(value: model.displayedAmount))
      .fixedSize(horizontal: true, vertical: false)
      .accessibilityLabel("\(model.currencyCode) \(model.formatAmount(model.displayedAmount))")
  }
}

/// Montant avec animation iOS native `contentTransition(.numericText)` — devise avant le chiffre.
public final class GlassNumericAmountView: ExpoView {
  private var fallbackLabel: UILabel?
  private var hostingController: UIHostingController<AnyView>?
  private var swiftModel: AnyObject?
  private var didPlayEnter = false
  private var enterScheduled = false

  var currencyCode: String = "USD" {
    didSet { syncProps(animateAmount: didPlayEnter) }
  }
  var currencySymbol: String = "$" {
    didSet { syncProps(animateAmount: didPlayEnter) }
  }
  var symbolPosition: String = "prefix" {
    didSet { syncProps(animateAmount: didPlayEnter) }
  }
  var amount: Double = 0 {
    didSet { syncProps(animateAmount: didPlayEnter) }
  }
  var localeIdentifier: String = "en-US" {
    didSet { syncProps(animateAmount: didPlayEnter) }
  }
  var replayToken: Int = 0 {
    didSet {
      if oldValue != replayToken {
        replayEnter()
      }
    }
  }

  public required init(appContext: AppContext? = nil) {
    super.init(appContext: appContext)
    setup()
  }

  public override var intrinsicContentSize: CGSize {
    measuredContentSize()
  }

  public override func sizeThatFits(_ size: CGSize) -> CGSize {
    let measured = measuredContentSize()
    if size.width == UIView.noIntrinsicMetric || size.width >= measured.width {
      return measured
    }
    return CGSize(width: size.width, height: measured.height)
  }

  private func measuredContentSize() -> CGSize {
    let height: CGFloat = 46
    if #available(iOS 17.0, *), let model = swiftModel as? NumericAmountModel {
      let width = max(ceil(model.amountTrackWidth()), 48)
      return CGSize(width: width, height: height)
    }

    let fallback = Self.fallbackAttributedText(
      currencyCode: currencyCode,
      amount: amount,
      localeIdentifier: localeIdentifier
    )
    let width = max(ceil(fallback.size().width), 48)
    return CGSize(width: width, height: height)
  }

  private func invalidateMeasuredSize() {
    invalidateIntrinsicContentSize()
    superview?.setNeedsLayout()
  }

  private func replayEnter() {
    didPlayEnter = false
    enterScheduled = false
    syncProps(animateAmount: false)
  }

  public override func didMoveToWindow() {
    super.didMoveToWindow()
    if window != nil {
      syncProps(animateAmount: didPlayEnter)
    }
  }

  public override func layoutSubviews() {
    super.layoutSubviews()
    hostingController?.view.frame = bounds
    fallbackLabel?.frame = bounds
  }

  private func setup() {
    clipsToBounds = true
    backgroundColor = .clear

    if #available(iOS 17.0, *) {
      setupSwiftUI()
    } else {
      setupFallback()
    }
  }

  @available(iOS 17.0, *)
  private func setupSwiftUI() {
    let model = NumericAmountModel()
    swiftModel = model
    let root = NumericAmountContent(model: model)
    let host = UIHostingController(rootView: AnyView(root))
    host.view.backgroundColor = .clear
    host.view.translatesAutoresizingMaskIntoConstraints = false
    addSubview(host.view)
    NSLayoutConstraint.activate([
      host.view.leadingAnchor.constraint(equalTo: leadingAnchor),
      host.view.trailingAnchor.constraint(equalTo: trailingAnchor),
      host.view.topAnchor.constraint(equalTo: topAnchor),
      host.view.bottomAnchor.constraint(equalTo: bottomAnchor),
    ])
    hostingController = host
    syncProps(animateAmount: false)
  }

  private func setupFallback() {
    let label = UILabel()
    label.translatesAutoresizingMaskIntoConstraints = false
    label.numberOfLines = 1
    label.adjustsFontSizeToFitWidth = true
    label.minimumScaleFactor = 0.7
    addSubview(label)
    NSLayoutConstraint.activate([
      label.leadingAnchor.constraint(equalTo: leadingAnchor),
      label.trailingAnchor.constraint(equalTo: trailingAnchor),
      label.topAnchor.constraint(equalTo: topAnchor),
      label.bottomAnchor.constraint(equalTo: bottomAnchor),
    ])
    fallbackLabel = label
    syncProps(animateAmount: false)
  }

  private func syncProps(animateAmount: Bool) {
    if #available(iOS 17.0, *), let model = swiftModel as? NumericAmountModel {
      model.currencyCode = currencyCode
      model.currencySymbol = currencySymbol
      model.symbolPosition = symbolPosition
      model.localeIdentifier = localeIdentifier
      model.targetAmount = amount

      guard hostingController != nil else { return }

      if !didPlayEnter {
        invalidateMeasuredSize()
        if !enterScheduled {
          enterScheduled = true
          DispatchQueue.main.async { [weak self] in
            guard let self else { return }
            guard let model = self.swiftModel as? NumericAmountModel else { return }
            self.didPlayEnter = true
            model.currencyCode = self.currencyCode
            model.currencySymbol = self.currencySymbol
            model.symbolPosition = self.symbolPosition
            model.localeIdentifier = self.localeIdentifier
            model.targetAmount = self.amount
            model.playEnter()
          }
        }
        return
      }

      if animateAmount {
        model.animateToTarget()
      }
      invalidateMeasuredSize()
      return
    }

    fallbackLabel?.attributedText = Self.fallbackAttributedText(
      currencyCode: currencyCode,
      amount: amount,
      localeIdentifier: localeIdentifier
    )
    invalidateMeasuredSize()
  }

  private static func fallbackAttributedText(
    currencyCode: String,
    amount: Double,
    localeIdentifier: String
  ) -> NSAttributedString {
    let formatter = NumberFormatter()
    formatter.numberStyle = .decimal
    formatter.locale = Locale(identifier: localeIdentifier)
    let isWhole = abs(amount.truncatingRemainder(dividingBy: 1)) < 0.0001
    formatter.maximumFractionDigits = isWhole ? 0 : 2
    formatter.minimumFractionDigits = isWhole ? 0 : 2
    let amountText = formatter.string(from: NSNumber(value: amount)) ?? "0"

    return NSAttributedString(
      string: amountText,
      attributes: [
        .font: UIFont.systemFont(ofSize: 38, weight: .semibold),
        .foregroundColor: UIColor.label,
      ]
    )
  }
}
