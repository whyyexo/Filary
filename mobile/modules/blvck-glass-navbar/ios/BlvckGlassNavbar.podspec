require 'json'

package = JSON.parse(File.read(File.join(__dir__, '..', 'package.json')))

Pod::Spec.new do |s|
  s.name           = 'BlvckGlassNavbar'
  s.version        = package['version']
  s.summary        = 'Native liquid glass navbar for Blvck'
  s.description    = 'Native liquid glass navbar for Blvck'
  s.license        = { :type => 'MIT' }
  s.author         = 'Blvck'
  s.homepage       = 'https://github.com/blvck'
  s.platforms      = { :ios => '16.4' }
  s.source         = { :git => '' }
  s.static_framework = true

  s.dependency 'ExpoModulesCore'

  s.source_files = 'BlvckGlassNavbarModule.swift', 'GlassMenuView.swift', 'GlassTabBarView.swift'
end
