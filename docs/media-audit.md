# Media migration note

- External OSS image URLs are preserved exactly as written in the Hexo source. `external-media.json` is the complete inventory and is not a failure list.
- Browser rendering, rather than HTTP `HEAD`, is the acceptance test for those URLs. The OSS endpoint intermittently times out or rejects `HEAD` requests from the build environment.
- The ten relative images used by `Phase Plane Method` were copied from its local asset directory and emitted as PNG, WebP, and AVIF.
- The new avatar is generated as an optimized WebP from the supplied source image.
- Unreferenced legacy image folders are intentionally excluded from this repository.
