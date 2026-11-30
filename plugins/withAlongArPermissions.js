const { withInfoPlist, withAndroidManifest } = require('@expo/config-plugins');

// Local rear-camera AR only. The app does not record audio, use cloud anchors,
// access the photo library, or require AR support for its ordinary activities.
module.exports = function withAlongArPermissions(config) {
  config = withInfoPlist(config, result => {
    // Keep the microphone and photo-library descriptions configured by the
    // bundled SDKs: Apple requires them even when ALONG does not call those APIs.
    delete result.modResults.NSPhotoLibraryAddUsageDescription;
    const required = result.modResults.UIRequiredDeviceCapabilities;
    if (Array.isArray(required)) result.modResults.UIRequiredDeviceCapabilities = required.filter(value => value !== 'arkit');
    else if (required && typeof required === 'object') delete required.arkit;
    return result;
  });
  return withAndroidManifest(config, result => {
    const manifest = result.modResults.manifest;
    manifest['uses-feature'] ??= [];
    for (const name of ['android.hardware.camera', 'android.hardware.camera.ar']) {
      let feature = manifest['uses-feature'].find(entry => entry.$['android:name'] === name);
      if (!feature) { feature = { $: { 'android:name': name } }; manifest['uses-feature'].push(feature); }
      feature.$['android:required'] = 'false';
      feature.$['tools:replace'] = 'android:required';
    }
    return result;
  });
};
