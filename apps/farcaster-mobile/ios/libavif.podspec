# The CocoaPods registry ends at 1.0.0. Build the two subspecs used by ExpoImage.
Pod::Spec.new do |s|
  s.name = 'libavif'
  s.version = '1.4.2'
  s.summary = 'AVIF image format library'
  s.homepage = 'https://github.com/AOMediaCodec/libavif'
  s.license = { :type => 'BSD-2-Clause', :file => 'LICENSE' }
  s.author = 'Alliance for Open Media'
  s.ios.deployment_target = '15.1'
  s.source = {
    :http => 'https://codeload.github.com/AOMediaCodec/libavif/tar.gz/c5240fc79fe5c2407e10afd35f5505ef6333ea49',
    :type => 'tgz',
    :sha256 => '5e9aa73e43af8021a57d744712ee0bc145267863afb7c9b118723a15dbd4cfbf'
  }
  # Match the bundled scaler used when libavif is built without system libyuv.
  s.prepare_command = 'mv third_party/libyuv/source/scale.c third_party/libyuv/source/yuv_scale.c'
  s.default_subspec = 'libdav1d'
  s.subspec 'core' do |core|
    core.source_files = 'src/*.c', 'include/avif/*.h',
                        'third_party/libyuv/source/*.c', 'third_party/libyuv/include/**/*.h'
    core.exclude_files = 'src/codec_*.c'
    core.public_header_files = 'include/avif/avif.h'
    core.pod_target_xcconfig = {
      'HEADER_SEARCH_PATHS' => '$(inherited) "${PODS_TARGET_SRCROOT}/include" "${PODS_TARGET_SRCROOT}/third_party/libyuv/include"'
    }
  end
  s.subspec 'libdav1d' do |codec|
    codec.dependency 'libavif/core'
    codec.dependency 'libdav1d', '>= 0.6.0'
    codec.source_files = 'src/codec_dav1d.c'
    codec.pod_target_xcconfig = {
      'HEADER_SEARCH_PATHS' => '$(inherited) "${PODS_ROOT}/libdav1d/dav1d/include"',
      'GCC_PREPROCESSOR_DEFINITIONS' => '$(inherited) AVIF_CODEC_DAV1D=1'
    }
  end
end
