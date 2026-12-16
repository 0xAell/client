# SDWebImage's 1.2.0 wrapper is the last CocoaPods release. Apply VideoLAN's
# CVE-2024-1580 fix (2b475307dc11be9a1c3cc4358102c76a7f386a51) to its pinned submodule.
Pod::Spec.new do |s|
  s.name = 'libdav1d'
  s.version = '1.2.0.1'
  s.summary = 'dav1d AV1 decoder with the upstream tile offset fix'
  s.homepage = 'https://github.com/videolan/dav1d'
  s.license = { :type => 'BSD-2-Clause', :file => 'dav1d/COPYING' }
  s.author = 'Alliance for Open Media'
  s.ios.deployment_target = '15.1'
  s.source = {
    :git => 'https://github.com/SDWebImage/libdav1d-Xcode.git',
    :commit => '0143c7ca8cf62ddc844031e1f3a661c99d086432',
    :submodules => true
  }

  patch = File.read(File.join(__dir__, 'dav1d-cve-2024-1580.patch'))
  s.prepare_command = <<~SH
    set -eu
    cp generate/version.h dav1d/include/dav1d/version.h
    cd dav1d
    git apply - <<'PATCH'
    #{patch}
    PATCH
  SH

  s.source_files = 'dav1d/src/**/*.{h,c}', 'dav1d/include/**/*.h', 'generate/*.h',
                   'generate/tmpl_16/*.c', 'generate/tmpl_arm/*.S'
  s.public_header_files = 'dav1d/include/dav1d/*.h'
  s.exclude_files = 'dav1d/src/ppc', 'dav1d/src/win32', 'dav1d/src/x86',
                    'dav1d/src/ext', 'dav1d/include/compat'
  s.preserve_paths = 'dav1d', 'generate'
  s.pod_target_xcconfig = {
    'USE_HEADERMAP' => 'NO',
    'GCC_WARN_UNINITIALIZED_AUTOS' => 'NO',
    'HEADER_SEARCH_PATHS' => '$(inherited) "${PODS_TARGET_SRCROOT}/dav1d" "${PODS_TARGET_SRCROOT}/dav1d/include" "${PODS_TARGET_SRCROOT}/generate"'
  }
end
