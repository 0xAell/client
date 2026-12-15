# ExpoImage requires 0.11.x. Its private conversion helpers use only the
# YUV fields that libavif 1.4.2 moved into avifYUVColorSpaceInfo.
Pod::Spec.new do |s|
  s.name = 'SDWebImageAVIFCoder'
  s.version = '0.11.1'
  s.summary = 'SDWebImage AVIF coder for the pinned libavif release'
  s.homepage = 'https://github.com/SDWebImage/SDWebImageAVIFCoder'
  s.license = { :type => 'MIT', :file => 'LICENSE' }
  s.author = 'DreamPiggy'
  s.ios.deployment_target = '15.1'
  s.source = {
    :http => 'https://codeload.github.com/SDWebImage/SDWebImageAVIFCoder/tar.gz/1c25e7aaca8b948d823401c34b2ba2595c96280c',
    :type => 'tgz',
    :sha256 => 'a26fbb0a52c4c24b2d6909dfd6027af237b28831514c59f7bedd8c397aa9a02d'
  }
  s.prepare_command = <<~'SH'
    set -eu
    file=SDWebImageAVIFCoder/Classes/Conversion.m
    test "$(grep -c 'avifReformatState' "$file")" = 4
    sed 's/avifReformatState/avifYUVColorSpaceInfo/g' "$file" > "$file.tmp"
    mv "$file.tmp" "$file"
  SH
  s.source_files = 'SDWebImageAVIFCoder/Classes/**/*', 'SDWebImageAVIFCoder/Module/SDWebImageAVIFCoder.h'
  s.public_header_files = 'SDWebImageAVIFCoder/Classes/Public/*.{h,m}', 'SDWebImageAVIFCoder/Module/SDWebImageAVIFCoder.h'
  s.private_header_files = 'SDWebImageAVIFCoder/Classes/Private/*.{h,m}'
  s.pod_target_xcconfig = { 'HEADER_SEARCH_PATHS' => '$(inherited) "${PODS_ROOT}/libavif/include"' }
  s.dependency 'SDWebImage', '~> 5.10'
  s.dependency 'libavif/core', '= 1.4.2'
  s.libraries = 'c++'
end
