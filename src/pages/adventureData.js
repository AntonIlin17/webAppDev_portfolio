// Written by tools/adventures/build_scenes.py from tools/adventures/scenes.json. Do not edit by hand.

// How a dither asset is laid out. The dots' colours are at the top left, `ink` pixels to a cell;
// `gutter` rows under them comes the dots' cover, `cover` pixels to a cell, as greys from `floor`
// (no dots) to 255 (a dot in every place).
export const sheet = {"ink": 1, "cover": 2, "gutter": 16, "floor": 8}

// One entry per scene, in scroll order. Sizes are in cells of the page's grid: `width` and `height`
// are the exterior's, `rect` is where the photo sits on it as fractions of it, `cells` is the photo
// and the gap after it, and `edge` is how far in the photo breaks up into dots and how round its
// corners are.
const scenes = [
  {
    "id": "01-dunes-under-clouds",
    "number": 1,
    "title": "Dunes under clouds",
    "alt": "Clouds over a broad sand flat and a dune ridge rising to the right.",
    "original": {
      "width": 4000,
      "height": 1848
    },
    "photo": {
      "src": "/adventures/01-dunes-under-clouds/photo.webp",
      "width": 2000,
      "height": 926,
      "small": "/adventures/01-dunes-under-clouds/photo-sm.webp",
      "smallWidth": 1080
    },
    "exterior": {
      "src": "/adventures/01-dunes-under-clouds/dither.webp",
      "width": 540,
      "height": 281,
      "rect": {
        "x": 0.25,
        "y": 0.20284697508896798,
        "width": 0.5,
        "height": 0.44483985765124556
      },
      "cells": {
        "width": 270,
        "height": 125,
        "gap": 99
      },
      "edge": {
        "band": 9,
        "corner": 12
      }
    },
    "exteriorSmall": {
      "src": "/adventures/01-dunes-under-clouds/dither-sm.webp",
      "width": 176,
      "height": 155,
      "rect": {
        "x": 0.14772727272727273,
        "y": 0.22580645161290322,
        "width": 0.7045454545454546,
        "height": 0.36774193548387096
      },
      "cells": {
        "width": 124,
        "height": 57,
        "gap": 63
      },
      "edge": {
        "band": 5,
        "corner": 6
      }
    }
  },
  {
    "id": "03-lake-side-selfie",
    "number": 3,
    "title": "Lake-side selfie",
    "alt": "Anton and his cousin smiling in hats beside the mountain lake.",
    "original": {
      "width": 4000,
      "height": 3000
    },
    "photo": {
      "src": "/adventures/03-lake-side-selfie/photo.webp",
      "width": 2000,
      "height": 1500,
      "small": "/adventures/03-lake-side-selfie/photo-sm.webp",
      "smallWidth": 1080
    },
    "exterior": {
      "src": "/adventures/03-lake-side-selfie/dither.webp",
      "width": 510,
      "height": 379,
      "rect": {
        "x": 0.2647058823529412,
        "y": 0.2612137203166227,
        "width": 0.47058823529411764,
        "height": 0.47493403693931396
      },
      "cells": {
        "width": 240,
        "height": 180,
        "gap": 100
      },
      "edge": {
        "band": 9,
        "corner": 12
      }
    },
    "exteriorSmall": {
      "src": "/adventures/03-lake-side-selfie/dither-sm.webp",
      "width": 176,
      "height": 194,
      "rect": {
        "x": 0.1590909090909091,
        "y": 0.26804123711340205,
        "width": 0.6818181818181818,
        "height": 0.4639175257731959
      },
      "cells": {
        "width": 120,
        "height": 90,
        "gap": 62
      },
      "edge": {
        "band": 5,
        "corner": 6
      }
    }
  },
  {
    "id": "04-forest-on-the-slope",
    "number": 4,
    "title": "Forest on the slope",
    "alt": "A conifer-covered mountainside below blue sky and sunlit clouds.",
    "original": {
      "width": 4032,
      "height": 3024
    },
    "photo": {
      "src": "/adventures/04-forest-on-the-slope/photo.webp",
      "width": 2000,
      "height": 1500,
      "small": "/adventures/04-forest-on-the-slope/photo-sm.webp",
      "smallWidth": 1080
    },
    "exterior": {
      "src": "/adventures/04-forest-on-the-slope/dither.webp",
      "width": 520,
      "height": 380,
      "rect": {
        "x": 0.2692307692307692,
        "y": 0.2631578947368421,
        "width": 0.46153846153846156,
        "height": 0.47368421052631576
      },
      "cells": {
        "width": 240,
        "height": 180,
        "gap": 100
      },
      "edge": {
        "band": 9,
        "corner": 12
      }
    },
    "exteriorSmall": {
      "src": "/adventures/04-forest-on-the-slope/dither-sm.webp",
      "width": 176,
      "height": 195,
      "rect": {
        "x": 0.1590909090909091,
        "y": 0.26666666666666666,
        "width": 0.6818181818181818,
        "height": 0.46153846153846156
      },
      "cells": {
        "width": 120,
        "height": 90,
        "gap": 62
      },
      "edge": {
        "band": 5,
        "corner": 6
      }
    }
  },
  {
    "id": "05-pines-above-the-creek",
    "number": 5,
    "title": "Pines above the creek",
    "alt": "Tall pines and a steep rock wall above a rocky creek bed.",
    "original": {
      "width": 3024,
      "height": 4032
    },
    "photo": {
      "src": "/adventures/05-pines-above-the-creek/photo.webp",
      "width": 1196,
      "height": 1600,
      "small": "/adventures/05-pines-above-the-creek/photo-sm.webp",
      "smallWidth": 777
    },
    "exterior": {
      "src": "/adventures/05-pines-above-the-creek/dither.webp",
      "width": 460,
      "height": 349,
      "rect": {
        "x": 0.3456521739130435,
        "y": 0.2177650429799427,
        "width": 0.30869565217391304,
        "height": 0.5444126074498568
      },
      "cells": {
        "width": 142,
        "height": 190,
        "gap": 98
      },
      "edge": {
        "band": 9,
        "corner": 12
      }
    },
    "exteriorSmall": {
      "src": "/adventures/05-pines-above-the-creek/dither-sm.webp",
      "width": 176,
      "height": 265,
      "rect": {
        "x": 0.19318181818181818,
        "y": 0.21509433962264152,
        "width": 0.6136363636363636,
        "height": 0.5471698113207547
      },
      "cells": {
        "width": 108,
        "height": 145,
        "gap": 63
      },
      "edge": {
        "band": 5,
        "corner": 6
      }
    }
  },
  {
    "id": "06-under-the-rock-overhang",
    "number": 6,
    "title": "Under the rock overhang",
    "alt": "Anton standing under a low rock shelf beside a boulder-strewn creek.",
    "original": {
      "width": 4000,
      "height": 1848
    },
    "photo": {
      "src": "/adventures/06-under-the-rock-overhang/photo.webp",
      "width": 2000,
      "height": 926,
      "small": "/adventures/06-under-the-rock-overhang/photo-sm.webp",
      "smallWidth": 1080
    },
    "exterior": {
      "src": "/adventures/06-under-the-rock-overhang/dither.webp",
      "width": 536,
      "height": 322,
      "rect": {
        "x": 0.24813432835820895,
        "y": 0.30434782608695654,
        "width": 0.503731343283582,
        "height": 0.38819875776397517
      },
      "cells": {
        "width": 270,
        "height": 125,
        "gap": 99
      },
      "edge": {
        "band": 9,
        "corner": 12
      }
    },
    "exteriorSmall": {
      "src": "/adventures/06-under-the-rock-overhang/dither-sm.webp",
      "width": 176,
      "height": 176,
      "rect": {
        "x": 0.14772727272727273,
        "y": 0.3181818181818182,
        "width": 0.7045454545454546,
        "height": 0.32386363636363635
      },
      "cells": {
        "width": 124,
        "height": 57,
        "gap": 63
      },
      "edge": {
        "band": 5,
        "corner": 6
      }
    }
  },
  {
    "id": "07-boulders-in-the-creek",
    "number": 7,
    "title": "Boulders in the creek",
    "alt": "A shallow rocky creek between steep evergreen slopes and large boulders.",
    "original": {
      "width": 4000,
      "height": 1848
    },
    "photo": {
      "src": "/adventures/07-boulders-in-the-creek/photo.webp",
      "width": 2000,
      "height": 926,
      "small": "/adventures/07-boulders-in-the-creek/photo-sm.webp",
      "smallWidth": 1080
    },
    "exterior": {
      "src": "/adventures/07-boulders-in-the-creek/dither.webp",
      "width": 530,
      "height": 323,
      "rect": {
        "x": 0.24528301886792453,
        "y": 0.3065015479876161,
        "width": 0.5094339622641509,
        "height": 0.38699690402476783
      },
      "cells": {
        "width": 270,
        "height": 125,
        "gap": 99
      },
      "edge": {
        "band": 9,
        "corner": 12
      }
    },
    "exteriorSmall": {
      "src": "/adventures/07-boulders-in-the-creek/dither-sm.webp",
      "width": 176,
      "height": 183,
      "rect": {
        "x": 0.14772727272727273,
        "y": 0.3442622950819672,
        "width": 0.7045454545454546,
        "height": 0.3114754098360656
      },
      "cells": {
        "width": 124,
        "height": 57,
        "gap": 63
      },
      "edge": {
        "band": 5,
        "corner": 6
      }
    }
  },
  {
    "id": "08-above-the-creek",
    "number": 8,
    "title": "Above the creek",
    "alt": "Anton on a sunny trail above a rocky creek and a stand of pines.",
    "original": {
      "width": 4000,
      "height": 1848
    },
    "photo": {
      "src": "/adventures/08-above-the-creek/photo.webp",
      "width": 2000,
      "height": 926,
      "small": "/adventures/08-above-the-creek/photo-sm.webp",
      "smallWidth": 1080
    },
    "exterior": {
      "src": "/adventures/08-above-the-creek/dither.webp",
      "width": 520,
      "height": 323,
      "rect": {
        "x": 0.2403846153846154,
        "y": 0.3065015479876161,
        "width": 0.5192307692307693,
        "height": 0.38699690402476783
      },
      "cells": {
        "width": 270,
        "height": 125,
        "gap": 99
      },
      "edge": {
        "band": 9,
        "corner": 12
      }
    },
    "exteriorSmall": {
      "src": "/adventures/08-above-the-creek/dither-sm.webp",
      "width": 176,
      "height": 183,
      "rect": {
        "x": 0.14772727272727273,
        "y": 0.3442622950819672,
        "width": 0.7045454545454546,
        "height": 0.3114754098360656
      },
      "cells": {
        "width": 124,
        "height": 57,
        "gap": 63
      },
      "edge": {
        "band": 5,
        "corner": 6
      }
    }
  },
  {
    "id": "09-wildflowers-along-the-trail",
    "number": 9,
    "title": "Wildflowers along the trail",
    "alt": "Small purple wildflowers and green leaves beside trail rocks.",
    "original": {
      "width": 1848,
      "height": 4000
    },
    "photo": {
      "src": "/adventures/09-wildflowers-along-the-trail/photo.webp",
      "width": 737,
      "height": 1600,
      "small": "/adventures/09-wildflowers-along-the-trail/photo-sm.webp",
      "smallWidth": 479
    },
    "exterior": {
      "src": "/adventures/09-wildflowers-along-the-trail/dither.webp",
      "width": 538,
      "height": 403,
      "rect": {
        "x": 0.41263940520446096,
        "y": 0.2456575682382134,
        "width": 0.17472118959107807,
        "height": 0.5062034739454094
      },
      "cells": {
        "width": 94,
        "height": 204,
        "gap": 100
      },
      "edge": {
        "band": 9,
        "corner": 12
      }
    },
    "exteriorSmall": {
      "src": "/adventures/09-wildflowers-along-the-trail/dither-sm.webp",
      "width": 176,
      "height": 295,
      "rect": {
        "x": 0.2727272727272727,
        "y": 0.2135593220338983,
        "width": 0.45454545454545453,
        "height": 0.5898305084745763
      },
      "cells": {
        "width": 80,
        "height": 174,
        "gap": 58
      },
      "edge": {
        "band": 5,
        "corner": 6
      }
    }
  },
  {
    "id": "10-balloon-over-the-meadow",
    "number": 10,
    "title": "Balloon over the meadow",
    "alt": "A single hot-air balloon in open sky above a grassy field and low ridge.",
    "original": {
      "width": 4000,
      "height": 1848
    },
    "photo": {
      "src": "/adventures/10-balloon-over-the-meadow/photo.webp",
      "width": 2000,
      "height": 926,
      "small": "/adventures/10-balloon-over-the-meadow/photo-sm.webp",
      "smallWidth": 1080
    },
    "exterior": {
      "src": "/adventures/10-balloon-over-the-meadow/dither.webp",
      "width": 538,
      "height": 324,
      "rect": {
        "x": 0.24907063197026022,
        "y": 0.30864197530864196,
        "width": 0.5018587360594795,
        "height": 0.38580246913580246
      },
      "cells": {
        "width": 270,
        "height": 125,
        "gap": 99
      },
      "edge": {
        "band": 9,
        "corner": 12
      }
    },
    "exteriorSmall": {
      "src": "/adventures/10-balloon-over-the-meadow/dither-sm.webp",
      "width": 176,
      "height": 179,
      "rect": {
        "x": 0.14772727272727273,
        "y": 0.329608938547486,
        "width": 0.7045454545454546,
        "height": 0.31843575418994413
      },
      "cells": {
        "width": 124,
        "height": 57,
        "gap": 63
      },
      "edge": {
        "band": 5,
        "corner": 6
      }
    }
  },
  {
    "id": "12-roadside-selfie",
    "number": 12,
    "title": "Roadside selfie",
    "alt": "Anton in a light T-shirt behind his cousin at a roadside pullout.",
    "original": {
      "width": 3000,
      "height": 4000
    },
    "photo": {
      "src": "/adventures/12-roadside-selfie/photo.webp",
      "width": 1196,
      "height": 1600,
      "small": "/adventures/12-roadside-selfie/photo-sm.webp",
      "smallWidth": 777
    },
    "exterior": {
      "src": "/adventures/12-roadside-selfie/dither.webp",
      "width": 464,
      "height": 344,
      "rect": {
        "x": 0.34698275862068967,
        "y": 0.20930232558139536,
        "width": 0.30603448275862066,
        "height": 0.5523255813953488
      },
      "cells": {
        "width": 142,
        "height": 190,
        "gap": 98
      },
      "edge": {
        "band": 9,
        "corner": 12
      }
    },
    "exteriorSmall": {
      "src": "/adventures/12-roadside-selfie/dither-sm.webp",
      "width": 176,
      "height": 262,
      "rect": {
        "x": 0.19318181818181818,
        "y": 0.2099236641221374,
        "width": 0.6136363636363636,
        "height": 0.5534351145038168
      },
      "cells": {
        "width": 108,
        "height": 145,
        "gap": 63
      },
      "edge": {
        "band": 5,
        "corner": 6
      }
    }
  },
  {
    "id": "13-standing-on-the-boulder",
    "number": 13,
    "title": "Standing on the boulder",
    "alt": "Anton in profile on a pale boulder with a steep mountain cliff behind him.",
    "original": {
      "width": 4000,
      "height": 1848
    },
    "photo": {
      "src": "/adventures/13-standing-on-the-boulder/photo.webp",
      "width": 2000,
      "height": 926,
      "small": "/adventures/13-standing-on-the-boulder/photo-sm.webp",
      "smallWidth": 1080
    },
    "exterior": {
      "src": "/adventures/13-standing-on-the-boulder/dither.webp",
      "width": 540,
      "height": 322,
      "rect": {
        "x": 0.25,
        "y": 0.30434782608695654,
        "width": 0.5,
        "height": 0.38819875776397517
      },
      "cells": {
        "width": 270,
        "height": 125,
        "gap": 99
      },
      "edge": {
        "band": 9,
        "corner": 12
      }
    },
    "exteriorSmall": {
      "src": "/adventures/13-standing-on-the-boulder/dither-sm.webp",
      "width": 176,
      "height": 176,
      "rect": {
        "x": 0.14772727272727273,
        "y": 0.3181818181818182,
        "width": 0.7045454545454546,
        "height": 0.32386363636363635
      },
      "cells": {
        "width": 124,
        "height": 57,
        "gap": 63
      },
      "edge": {
        "band": 5,
        "corner": 6
      }
    }
  },
  {
    "id": "14-selfie-below-the-escarpment",
    "number": 14,
    "title": "Selfie below the escarpment",
    "alt": "Anton in front of a steep cliff and a rocky desert slope.",
    "original": {
      "width": 4032,
      "height": 3024
    },
    "photo": {
      "src": "/adventures/14-selfie-below-the-escarpment/photo.webp",
      "width": 2000,
      "height": 1500,
      "small": "/adventures/14-selfie-below-the-escarpment/photo-sm.webp",
      "smallWidth": 1080
    },
    "exterior": {
      "src": "/adventures/14-selfie-below-the-escarpment/dither.webp",
      "width": 502,
      "height": 377,
      "rect": {
        "x": 0.26095617529880477,
        "y": 0.2572944297082228,
        "width": 0.47808764940239046,
        "height": 0.47745358090185674
      },
      "cells": {
        "width": 240,
        "height": 180,
        "gap": 100
      },
      "edge": {
        "band": 9,
        "corner": 12
      }
    },
    "exteriorSmall": {
      "src": "/adventures/14-selfie-below-the-escarpment/dither-sm.webp",
      "width": 176,
      "height": 188,
      "rect": {
        "x": 0.1590909090909091,
        "y": 0.2553191489361702,
        "width": 0.6818181818181818,
        "height": 0.4787234042553192
      },
      "cells": {
        "width": 120,
        "height": 90,
        "gap": 62
      },
      "edge": {
        "band": 5,
        "corner": 6
      }
    }
  },
  {
    "id": "15-bird-on-a-branch",
    "number": 15,
    "title": "Bird on a branch",
    "alt": "A small bird perched on a bare twig against clear blue sky.",
    "original": {
      "width": 1848,
      "height": 4000
    },
    "photo": {
      "src": "/adventures/15-bird-on-a-branch/photo.webp",
      "width": 737,
      "height": 1600,
      "small": "/adventures/15-bird-on-a-branch/photo-sm.webp",
      "smallWidth": 479
    },
    "exterior": {
      "src": "/adventures/15-bird-on-a-branch/dither.webp",
      "width": 532,
      "height": 404,
      "rect": {
        "x": 0.4116541353383459,
        "y": 0.24752475247524752,
        "width": 0.17669172932330826,
        "height": 0.504950495049505
      },
      "cells": {
        "width": 94,
        "height": 204,
        "gap": 100
      },
      "edge": {
        "band": 9,
        "corner": 12
      }
    },
    "exteriorSmall": {
      "src": "/adventures/15-bird-on-a-branch/dither-sm.webp",
      "width": 176,
      "height": 294,
      "rect": {
        "x": 0.2727272727272727,
        "y": 0.2108843537414966,
        "width": 0.45454545454545453,
        "height": 0.5918367346938775
      },
      "cells": {
        "width": 80,
        "height": 174,
        "gap": 58
      },
      "edge": {
        "band": 5,
        "corner": 6
      }
    }
  },
  {
    "id": "16-portrait-above-the-scrubland",
    "number": 16,
    "title": "Portrait above the scrubland",
    "alt": "Anton wearing a sun hat in front of a broad dry plain.",
    "original": {
      "width": 4000,
      "height": 1848
    },
    "photo": {
      "src": "/adventures/16-portrait-above-the-scrubland/photo.webp",
      "width": 2000,
      "height": 926,
      "small": "/adventures/16-portrait-above-the-scrubland/photo-sm.webp",
      "smallWidth": 1080
    },
    "exterior": {
      "src": "/adventures/16-portrait-above-the-scrubland/dither.webp",
      "width": 540,
      "height": 324,
      "rect": {
        "x": 0.25,
        "y": 0.30864197530864196,
        "width": 0.5,
        "height": 0.38580246913580246
      },
      "cells": {
        "width": 270,
        "height": 125,
        "gap": 99
      },
      "edge": {
        "band": 9,
        "corner": 12
      }
    },
    "exteriorSmall": {
      "src": "/adventures/16-portrait-above-the-scrubland/dither-sm.webp",
      "width": 176,
      "height": 179,
      "rect": {
        "x": 0.14772727272727273,
        "y": 0.329608938547486,
        "width": 0.7045454545454546,
        "height": 0.31843575418994413
      },
      "cells": {
        "width": 124,
        "height": 57,
        "gap": 63
      },
      "edge": {
        "band": 5,
        "corner": 6
      }
    }
  },
  {
    "id": "17-stone-amphitheater",
    "number": 17,
    "title": "The stone amphitheater",
    "alt": "Anton heading toward semicircular rows of stone seats outside a cavern.",
    "original": {
      "width": 4000,
      "height": 1848
    },
    "photo": {
      "src": "/adventures/17-stone-amphitheater/photo.webp",
      "width": 2000,
      "height": 926,
      "small": "/adventures/17-stone-amphitheater/photo-sm.webp",
      "smallWidth": 1080
    },
    "exterior": {
      "src": "/adventures/17-stone-amphitheater/dither.webp",
      "width": 544,
      "height": 323,
      "rect": {
        "x": 0.25183823529411764,
        "y": 0.3065015479876161,
        "width": 0.4963235294117647,
        "height": 0.38699690402476783
      },
      "cells": {
        "width": 270,
        "height": 125,
        "gap": 99
      },
      "edge": {
        "band": 9,
        "corner": 12
      }
    },
    "exteriorSmall": {
      "src": "/adventures/17-stone-amphitheater/dither-sm.webp",
      "width": 176,
      "height": 183,
      "rect": {
        "x": 0.14772727272727273,
        "y": 0.3442622950819672,
        "width": 0.7045454545454546,
        "height": 0.3114754098360656
      },
      "cells": {
        "width": 124,
        "height": 57,
        "gap": 63
      },
      "edge": {
        "band": 5,
        "corner": 6
      }
    }
  },
  {
    "id": "18-natural-cave-entrance",
    "number": 18,
    "title": "Natural cave entrance",
    "alt": "A shadowed cave entrance below a sunlit rock shelf and low plants.",
    "original": {
      "width": 4000,
      "height": 1848
    },
    "photo": {
      "src": "/adventures/18-natural-cave-entrance/photo.webp",
      "width": 2000,
      "height": 926,
      "small": "/adventures/18-natural-cave-entrance/photo-sm.webp",
      "smallWidth": 1080
    },
    "exterior": {
      "src": "/adventures/18-natural-cave-entrance/dither.webp",
      "width": 538,
      "height": 323,
      "rect": {
        "x": 0.24907063197026022,
        "y": 0.3065015479876161,
        "width": 0.5018587360594795,
        "height": 0.38699690402476783
      },
      "cells": {
        "width": 270,
        "height": 125,
        "gap": 99
      },
      "edge": {
        "band": 9,
        "corner": 12
      }
    },
    "exteriorSmall": {
      "src": "/adventures/18-natural-cave-entrance/dither-sm.webp",
      "width": 176,
      "height": 183,
      "rect": {
        "x": 0.14772727272727273,
        "y": 0.3442622950819672,
        "width": 0.7045454545454546,
        "height": 0.3114754098360656
      },
      "cells": {
        "width": 124,
        "height": 57,
        "gap": 63
      },
      "edge": {
        "band": 5,
        "corner": 6
      }
    }
  },
  {
    "id": "19-rail-into-the-cavern",
    "number": 19,
    "title": "Rail into the cavern",
    "alt": "A curving handrail along a dim underground trail between large rocks.",
    "original": {
      "width": 4000,
      "height": 1848
    },
    "photo": {
      "src": "/adventures/19-rail-into-the-cavern/photo.webp",
      "width": 2000,
      "height": 926,
      "small": "/adventures/19-rail-into-the-cavern/photo-sm.webp",
      "smallWidth": 1080
    },
    "exterior": {
      "src": "/adventures/19-rail-into-the-cavern/dither.webp",
      "width": 540,
      "height": 323,
      "rect": {
        "x": 0.25,
        "y": 0.3065015479876161,
        "width": 0.5,
        "height": 0.38699690402476783
      },
      "cells": {
        "width": 270,
        "height": 125,
        "gap": 99
      },
      "edge": {
        "band": 9,
        "corner": 12
      }
    },
    "exteriorSmall": {
      "src": "/adventures/19-rail-into-the-cavern/dither-sm.webp",
      "width": 176,
      "height": 183,
      "rect": {
        "x": 0.14772727272727273,
        "y": 0.3442622950819672,
        "width": 0.7045454545454546,
        "height": 0.3114754098360656
      },
      "cells": {
        "width": 124,
        "height": 57,
        "gap": 63
      },
      "edge": {
        "band": 5,
        "corner": 6
      }
    }
  },
  {
    "id": "20-sweep-of-stalactites",
    "number": 20,
    "title": "A sweep of stalactites",
    "alt": "Illuminated limestone stalactites hanging above a curving cave walkway.",
    "original": {
      "width": 4000,
      "height": 1848
    },
    "photo": {
      "src": "/adventures/20-sweep-of-stalactites/photo.webp",
      "width": 2000,
      "height": 926,
      "small": "/adventures/20-sweep-of-stalactites/photo-sm.webp",
      "smallWidth": 1080
    },
    "exterior": {
      "src": "/adventures/20-sweep-of-stalactites/dither.webp",
      "width": 522,
      "height": 323,
      "rect": {
        "x": 0.2413793103448276,
        "y": 0.3065015479876161,
        "width": 0.5172413793103449,
        "height": 0.38699690402476783
      },
      "cells": {
        "width": 270,
        "height": 125,
        "gap": 99
      },
      "edge": {
        "band": 9,
        "corner": 12
      }
    },
    "exteriorSmall": {
      "src": "/adventures/20-sweep-of-stalactites/dither-sm.webp",
      "width": 176,
      "height": 183,
      "rect": {
        "x": 0.14772727272727273,
        "y": 0.3442622950819672,
        "width": 0.7045454545454546,
        "height": 0.3114754098360656
      },
      "cells": {
        "width": 124,
        "height": 57,
        "gap": 63
      },
      "edge": {
        "band": 5,
        "corner": 6
      }
    }
  },
  {
    "id": "21-two-in-the-cavern",
    "number": 21,
    "title": "Two in the cavern",
    "alt": "Anton and his cousin smiling together on a cavern walkway.",
    "original": {
      "width": 2544,
      "height": 3392
    },
    "photo": {
      "src": "/adventures/21-two-in-the-cavern/photo.webp",
      "width": 1196,
      "height": 1600,
      "small": "/adventures/21-two-in-the-cavern/photo-sm.webp",
      "smallWidth": 777
    },
    "exterior": {
      "src": "/adventures/21-two-in-the-cavern/dither.webp",
      "width": 530,
      "height": 387,
      "rect": {
        "x": 0.3660377358490566,
        "y": 0.2558139534883721,
        "width": 0.2679245283018868,
        "height": 0.4909560723514212
      },
      "cells": {
        "width": 142,
        "height": 190,
        "gap": 98
      },
      "edge": {
        "band": 9,
        "corner": 12
      }
    },
    "exteriorSmall": {
      "src": "/adventures/21-two-in-the-cavern/dither-sm.webp",
      "width": 176,
      "height": 271,
      "rect": {
        "x": 0.19318181818181818,
        "y": 0.23247232472324722,
        "width": 0.6136363636363636,
        "height": 0.5350553505535055
      },
      "cells": {
        "width": 108,
        "height": 145,
        "gap": 63
      },
      "edge": {
        "band": 5,
        "corner": 6
      }
    }
  },
  {
    "id": "22-backlit-cavern-chamber",
    "number": 22,
    "title": "Backlit cavern chamber",
    "alt": "Dark cave formations silhouetted against a lit limestone chamber.",
    "original": {
      "width": 4032,
      "height": 3024
    },
    "photo": {
      "src": "/adventures/22-backlit-cavern-chamber/photo.webp",
      "width": 2000,
      "height": 1500,
      "small": "/adventures/22-backlit-cavern-chamber/photo-sm.webp",
      "smallWidth": 1080
    },
    "exterior": {
      "src": "/adventures/22-backlit-cavern-chamber/dither.webp",
      "width": 478,
      "height": 354,
      "rect": {
        "x": 0.2489539748953975,
        "y": 0.24293785310734464,
        "width": 0.502092050209205,
        "height": 0.5084745762711864
      },
      "cells": {
        "width": 240,
        "height": 180,
        "gap": 100
      },
      "edge": {
        "band": 9,
        "corner": 12
      }
    },
    "exteriorSmall": {
      "src": "/adventures/22-backlit-cavern-chamber/dither-sm.webp",
      "width": 176,
      "height": 177,
      "rect": {
        "x": 0.1590909090909091,
        "y": 0.24293785310734464,
        "width": 0.6818181818181818,
        "height": 0.5084745762711864
      },
      "cells": {
        "width": 120,
        "height": 90,
        "gap": 62
      },
      "edge": {
        "band": 5,
        "corner": 6
      }
    }
  },
  {
    "id": "23-lit-pocket-in-the-cavern",
    "number": 23,
    "title": "A lit pocket in the cavern",
    "alt": "A bright cluster of cave formations seen through a dark opening.",
    "original": {
      "width": 1848,
      "height": 4000
    },
    "photo": {
      "src": "/adventures/23-lit-pocket-in-the-cavern/photo.webp",
      "width": 737,
      "height": 1600,
      "small": "/adventures/23-lit-pocket-in-the-cavern/photo-sm.webp",
      "smallWidth": 479
    },
    "exterior": {
      "src": "/adventures/23-lit-pocket-in-the-cavern/dither.webp",
      "width": 544,
      "height": 404,
      "rect": {
        "x": 0.41360294117647056,
        "y": 0.24752475247524752,
        "width": 0.17279411764705882,
        "height": 0.504950495049505
      },
      "cells": {
        "width": 94,
        "height": 204,
        "gap": 100
      },
      "edge": {
        "band": 9,
        "corner": 12
      }
    },
    "exteriorSmall": {
      "src": "/adventures/23-lit-pocket-in-the-cavern/dither-sm.webp",
      "width": 176,
      "height": 294,
      "rect": {
        "x": 0.2727272727272727,
        "y": 0.2108843537414966,
        "width": 0.45454545454545453,
        "height": 0.5918367346938775
      },
      "cells": {
        "width": 80,
        "height": 174,
        "gap": 58
      },
      "edge": {
        "band": 5,
        "corner": 6
      }
    }
  },
  {
    "id": "24-cactus-in-the-dust",
    "number": 24,
    "title": "Cactus in the dust",
    "alt": "Two small cactus stems growing in dusty ground among straw and brush.",
    "original": {
      "width": 1848,
      "height": 4000
    },
    "photo": {
      "src": "/adventures/24-cactus-in-the-dust/photo.webp",
      "width": 737,
      "height": 1600,
      "small": "/adventures/24-cactus-in-the-dust/photo-sm.webp",
      "smallWidth": 479
    },
    "exterior": {
      "src": "/adventures/24-cactus-in-the-dust/dither.webp",
      "width": 450,
      "height": 342,
      "rect": {
        "x": 0.39555555555555555,
        "y": 0.17543859649122806,
        "width": 0.2088888888888889,
        "height": 0.5964912280701754
      },
      "cells": {
        "width": 94,
        "height": 204,
        "gap": 100
      },
      "edge": {
        "band": 9,
        "corner": 12
      }
    },
    "exteriorSmall": {
      "src": "/adventures/24-cactus-in-the-dust/dither-sm.webp",
      "width": 176,
      "height": 283,
      "rect": {
        "x": 0.2727272727272727,
        "y": 0.18021201413427562,
        "width": 0.45454545454545453,
        "height": 0.6148409893992933
      },
      "cells": {
        "width": 80,
        "height": 174,
        "gap": 58
      },
      "edge": {
        "band": 5,
        "corner": 6
      }
    }
  },
  {
    "id": "25-tree-below-the-red-cliffs",
    "number": 25,
    "title": "Tree below the red cliffs",
    "alt": "A low tree in a tan clearing with red cliffs and blue sky behind it.",
    "original": {
      "width": 4000,
      "height": 1848
    },
    "photo": {
      "src": "/adventures/25-tree-below-the-red-cliffs/photo.webp",
      "width": 2000,
      "height": 926,
      "small": "/adventures/25-tree-below-the-red-cliffs/photo-sm.webp",
      "smallWidth": 1080
    },
    "exterior": {
      "src": "/adventures/25-tree-below-the-red-cliffs/dither.webp",
      "width": 524,
      "height": 324,
      "rect": {
        "x": 0.24236641221374045,
        "y": 0.30864197530864196,
        "width": 0.5152671755725191,
        "height": 0.38580246913580246
      },
      "cells": {
        "width": 270,
        "height": 125,
        "gap": 99
      },
      "edge": {
        "band": 9,
        "corner": 12
      }
    },
    "exteriorSmall": {
      "src": "/adventures/25-tree-below-the-red-cliffs/dither-sm.webp",
      "width": 176,
      "height": 179,
      "rect": {
        "x": 0.14772727272727273,
        "y": 0.329608938547486,
        "width": 0.7045454545454546,
        "height": 0.31843575418994413
      },
      "cells": {
        "width": 124,
        "height": 57,
        "gap": 63
      },
      "edge": {
        "band": 5,
        "corner": 6
      }
    }
  },
  {
    "id": "26-long-view-across-the-canyon",
    "number": 26,
    "title": "Long view across the canyon",
    "alt": "A broad dry canyon stretching to a flat distant rim under large clouds.",
    "original": {
      "width": 4000,
      "height": 1848
    },
    "photo": {
      "src": "/adventures/26-long-view-across-the-canyon/photo.webp",
      "width": 2000,
      "height": 926,
      "small": "/adventures/26-long-view-across-the-canyon/photo-sm.webp",
      "smallWidth": 1080
    },
    "exterior": {
      "src": "/adventures/26-long-view-across-the-canyon/dither.webp",
      "width": 536,
      "height": 323,
      "rect": {
        "x": 0.24813432835820895,
        "y": 0.3065015479876161,
        "width": 0.503731343283582,
        "height": 0.38699690402476783
      },
      "cells": {
        "width": 270,
        "height": 125,
        "gap": 99
      },
      "edge": {
        "band": 9,
        "corner": 12
      }
    },
    "exteriorSmall": {
      "src": "/adventures/26-long-view-across-the-canyon/dither-sm.webp",
      "width": 176,
      "height": 179,
      "rect": {
        "x": 0.14772727272727273,
        "y": 0.329608938547486,
        "width": 0.7045454545454546,
        "height": 0.31843575418994413
      },
      "cells": {
        "width": 124,
        "height": 57,
        "gap": 63
      },
      "edge": {
        "band": 5,
        "corner": 6
      }
    }
  },
  {
    "id": "27-two-in-the-high-desert",
    "number": 27,
    "title": "Two in the high desert",
    "alt": "Anton and his cousin standing in a grassy high-desert plain.",
    "original": {
      "width": 4000,
      "height": 1848
    },
    "photo": {
      "src": "/adventures/27-two-in-the-high-desert/photo.webp",
      "width": 2000,
      "height": 926,
      "small": "/adventures/27-two-in-the-high-desert/photo-sm.webp",
      "smallWidth": 1080
    },
    "exterior": {
      "src": "/adventures/27-two-in-the-high-desert/dither.webp",
      "width": 538,
      "height": 323,
      "rect": {
        "x": 0.24907063197026022,
        "y": 0.3065015479876161,
        "width": 0.5018587360594795,
        "height": 0.38699690402476783
      },
      "cells": {
        "width": 270,
        "height": 125,
        "gap": 99
      },
      "edge": {
        "band": 9,
        "corner": 12
      }
    },
    "exteriorSmall": {
      "src": "/adventures/27-two-in-the-high-desert/dither-sm.webp",
      "width": 176,
      "height": 183,
      "rect": {
        "x": 0.14772727272727273,
        "y": 0.3442622950819672,
        "width": 0.7045454545454546,
        "height": 0.3114754098360656
      },
      "cells": {
        "width": 124,
        "height": 57,
        "gap": 63
      },
      "edge": {
        "band": 5,
        "corner": 6
      }
    }
  },
  {
    "id": "29-looking-out-from-the-cliff",
    "number": 29,
    "title": "Looking out from the cliff",
    "alt": "View past a curved rock wall into a green valley with stone formations below.",
    "original": {
      "width": 4032,
      "height": 3024
    },
    "photo": {
      "src": "/adventures/29-looking-out-from-the-cliff/photo.webp",
      "width": 2000,
      "height": 1500,
      "small": "/adventures/29-looking-out-from-the-cliff/photo-sm.webp",
      "smallWidth": 1080
    },
    "exterior": {
      "src": "/adventures/29-looking-out-from-the-cliff/dither.webp",
      "width": 450,
      "height": 338,
      "rect": {
        "x": 0.23333333333333334,
        "y": 0.1952662721893491,
        "width": 0.5333333333333333,
        "height": 0.5325443786982249
      },
      "cells": {
        "width": 240,
        "height": 180,
        "gap": 100
      },
      "edge": {
        "band": 9,
        "corner": 12
      }
    },
    "exteriorSmall": {
      "src": "/adventures/29-looking-out-from-the-cliff/dither-sm.webp",
      "width": 176,
      "height": 169,
      "rect": {
        "x": 0.1590909090909091,
        "y": 0.1952662721893491,
        "width": 0.6818181818181818,
        "height": 0.5325443786982249
      },
      "cells": {
        "width": 120,
        "height": 90,
        "gap": 62
      },
      "edge": {
        "band": 5,
        "corner": 6
      }
    }
  },
  {
    "id": "30-inside-a-cliff-opening",
    "number": 30,
    "title": "Inside a cliff opening",
    "alt": "Anton sitting inside a deep cliff opening overlooking a green canyon.",
    "original": {
      "width": 4000,
      "height": 1848
    },
    "photo": {
      "src": "/adventures/30-inside-a-cliff-opening/photo.webp",
      "width": 2000,
      "height": 926,
      "small": "/adventures/30-inside-a-cliff-opening/photo-sm.webp",
      "smallWidth": 1080
    },
    "exterior": {
      "src": "/adventures/30-inside-a-cliff-opening/dither.webp",
      "width": 538,
      "height": 324,
      "rect": {
        "x": 0.24907063197026022,
        "y": 0.30864197530864196,
        "width": 0.5018587360594795,
        "height": 0.38580246913580246
      },
      "cells": {
        "width": 270,
        "height": 125,
        "gap": 99
      },
      "edge": {
        "band": 9,
        "corner": 12
      }
    },
    "exteriorSmall": {
      "src": "/adventures/30-inside-a-cliff-opening/dither-sm.webp",
      "width": 176,
      "height": 182,
      "rect": {
        "x": 0.14772727272727273,
        "y": 0.34065934065934067,
        "width": 0.7045454545454546,
        "height": 0.3131868131868132
      },
      "cells": {
        "width": 124,
        "height": 57,
        "gap": 63
      },
      "edge": {
        "band": 5,
        "corner": 6
      }
    }
  },
  {
    "id": "31-looking-up-the-cliff",
    "number": 31,
    "title": "Looking up the cliff",
    "alt": "Small openings in a tall rough cliff face seen from below under dramatic clouds.",
    "original": {
      "width": 3024,
      "height": 4032
    },
    "photo": {
      "src": "/adventures/31-looking-up-the-cliff/photo.webp",
      "width": 1196,
      "height": 1600,
      "small": "/adventures/31-looking-up-the-cliff/photo-sm.webp",
      "smallWidth": 777
    },
    "exterior": {
      "src": "/adventures/31-looking-up-the-cliff/dither.webp",
      "width": 524,
      "height": 387,
      "rect": {
        "x": 0.36450381679389315,
        "y": 0.2558139534883721,
        "width": 0.27099236641221375,
        "height": 0.4909560723514212
      },
      "cells": {
        "width": 142,
        "height": 190,
        "gap": 98
      },
      "edge": {
        "band": 9,
        "corner": 12
      }
    },
    "exteriorSmall": {
      "src": "/adventures/31-looking-up-the-cliff/dither-sm.webp",
      "width": 176,
      "height": 271,
      "rect": {
        "x": 0.19318181818181818,
        "y": 0.23247232472324722,
        "width": 0.6136363636363636,
        "height": 0.5350553505535055
      },
      "cells": {
        "width": 108,
        "height": 145,
        "gap": 63
      },
      "edge": {
        "band": 5,
        "corner": 6
      }
    }
  },
  {
    "id": "32-storm-over-the-mesa",
    "number": 32,
    "title": "Storm over the mesa",
    "alt": "Low dark clouds over a flat-topped mesa and sparse dry grass.",
    "original": {
      "width": 4032,
      "height": 3024
    },
    "photo": {
      "src": "/adventures/32-storm-over-the-mesa/photo.webp",
      "width": 2000,
      "height": 1500,
      "small": "/adventures/32-storm-over-the-mesa/photo-sm.webp",
      "smallWidth": 1080
    },
    "exterior": {
      "src": "/adventures/32-storm-over-the-mesa/dither.webp",
      "width": 520,
      "height": 378,
      "rect": {
        "x": 0.2692307692307692,
        "y": 0.25925925925925924,
        "width": 0.46153846153846156,
        "height": 0.47619047619047616
      },
      "cells": {
        "width": 240,
        "height": 180,
        "gap": 100
      },
      "edge": {
        "band": 9,
        "corner": 12
      }
    },
    "exteriorSmall": {
      "src": "/adventures/32-storm-over-the-mesa/dither-sm.webp",
      "width": 176,
      "height": 194,
      "rect": {
        "x": 0.1590909090909091,
        "y": 0.26804123711340205,
        "width": 0.6818181818181818,
        "height": 0.4639175257731959
      },
      "cells": {
        "width": 120,
        "height": 90,
        "gap": 62
      },
      "edge": {
        "band": 5,
        "corner": 6
      }
    }
  },
  {
    "id": "33-arms-wide-at-the-overlook",
    "number": 33,
    "title": "Arms wide at the overlook",
    "alt": "Anton with arms outstretched in front of pale and red canyon walls.",
    "original": {
      "width": 4000,
      "height": 1848
    },
    "photo": {
      "src": "/adventures/33-arms-wide-at-the-overlook/photo.webp",
      "width": 2000,
      "height": 926,
      "small": "/adventures/33-arms-wide-at-the-overlook/photo-sm.webp",
      "smallWidth": 1080
    },
    "exterior": {
      "src": "/adventures/33-arms-wide-at-the-overlook/dither.webp",
      "width": 538,
      "height": 324,
      "rect": {
        "x": 0.24907063197026022,
        "y": 0.30864197530864196,
        "width": 0.5018587360594795,
        "height": 0.38580246913580246
      },
      "cells": {
        "width": 270,
        "height": 125,
        "gap": 99
      },
      "edge": {
        "band": 9,
        "corner": 12
      }
    },
    "exteriorSmall": {
      "src": "/adventures/33-arms-wide-at-the-overlook/dither-sm.webp",
      "width": 176,
      "height": 182,
      "rect": {
        "x": 0.14772727272727273,
        "y": 0.34065934065934067,
        "width": 0.7045454545454546,
        "height": 0.3131868131868132
      },
      "cells": {
        "width": 124,
        "height": 57,
        "gap": 63
      },
      "edge": {
        "band": 5,
        "corner": 6
      }
    }
  },
  {
    "id": "34-sky-between-red-rocks",
    "number": 34,
    "title": "Sky between red rocks",
    "alt": "Blue sky and bright clouds between two angular red sandstone outcrops.",
    "original": {
      "width": 4000,
      "height": 1848
    },
    "photo": {
      "src": "/adventures/34-sky-between-red-rocks/photo.webp",
      "width": 2000,
      "height": 926,
      "small": "/adventures/34-sky-between-red-rocks/photo-sm.webp",
      "smallWidth": 1080
    },
    "exterior": {
      "src": "/adventures/34-sky-between-red-rocks/dither.webp",
      "width": 504,
      "height": 323,
      "rect": {
        "x": 0.23214285714285715,
        "y": 0.3065015479876161,
        "width": 0.5357142857142857,
        "height": 0.38699690402476783
      },
      "cells": {
        "width": 270,
        "height": 125,
        "gap": 99
      },
      "edge": {
        "band": 9,
        "corner": 12
      }
    },
    "exteriorSmall": {
      "src": "/adventures/34-sky-between-red-rocks/dither-sm.webp",
      "width": 176,
      "height": 174,
      "rect": {
        "x": 0.14772727272727273,
        "y": 0.3103448275862069,
        "width": 0.7045454545454546,
        "height": 0.3275862068965517
      },
      "cells": {
        "width": 124,
        "height": 57,
        "gap": 63
      },
      "edge": {
        "band": 5,
        "corner": 6
      }
    }
  },
  {
    "id": "35-sandstone-ledge",
    "number": 35,
    "title": "Standing on the sandstone ledge",
    "alt": "Anton on a foreground ledge opposite a steep red sandstone fin.",
    "original": {
      "width": 4000,
      "height": 1848
    },
    "photo": {
      "src": "/adventures/35-sandstone-ledge/photo.webp",
      "width": 2000,
      "height": 926,
      "small": "/adventures/35-sandstone-ledge/photo-sm.webp",
      "smallWidth": 1080
    },
    "exterior": {
      "src": "/adventures/35-sandstone-ledge/dither.webp",
      "width": 538,
      "height": 323,
      "rect": {
        "x": 0.24907063197026022,
        "y": 0.3065015479876161,
        "width": 0.5018587360594795,
        "height": 0.38699690402476783
      },
      "cells": {
        "width": 270,
        "height": 125,
        "gap": 99
      },
      "edge": {
        "band": 9,
        "corner": 12
      }
    },
    "exteriorSmall": {
      "src": "/adventures/35-sandstone-ledge/dither-sm.webp",
      "width": 176,
      "height": 182,
      "rect": {
        "x": 0.14772727272727273,
        "y": 0.34065934065934067,
        "width": 0.7045454545454546,
        "height": 0.3131868131868132
      },
      "cells": {
        "width": 124,
        "height": 57,
        "gap": 63
      },
      "edge": {
        "band": 5,
        "corner": 6
      }
    }
  },
  {
    "id": "36-road-through-the-pines",
    "number": 36,
    "title": "Road through the pines",
    "alt": "An asphalt road curving through forested slopes under a bright cloud.",
    "original": {
      "width": 4032,
      "height": 3024
    },
    "photo": {
      "src": "/adventures/36-road-through-the-pines/photo.webp",
      "width": 2000,
      "height": 1500,
      "small": "/adventures/36-road-through-the-pines/photo-sm.webp",
      "smallWidth": 1080
    },
    "exterior": {
      "src": "/adventures/36-road-through-the-pines/dither.webp",
      "width": 518,
      "height": 379,
      "rect": {
        "x": 0.26833976833976836,
        "y": 0.2612137203166227,
        "width": 0.46332046332046334,
        "height": 0.47493403693931396
      },
      "cells": {
        "width": 240,
        "height": 180,
        "gap": 100
      },
      "edge": {
        "band": 9,
        "corner": 12
      }
    },
    "exteriorSmall": {
      "src": "/adventures/36-road-through-the-pines/dither-sm.webp",
      "width": 176,
      "height": 194,
      "rect": {
        "x": 0.1590909090909091,
        "y": 0.26804123711340205,
        "width": 0.6818181818181818,
        "height": 0.4639175257731959
      },
      "cells": {
        "width": 120,
        "height": 90,
        "gap": 62
      },
      "edge": {
        "band": 5,
        "corner": 6
      }
    }
  },
  {
    "id": "37-shadow-on-rippled-sand",
    "number": 37,
    "title": "Shadow on rippled sand",
    "alt": "Diagonal wind ripples in pale sand beside a photographer’s shadow.",
    "original": {
      "width": 1848,
      "height": 4000
    },
    "photo": {
      "src": "/adventures/37-shadow-on-rippled-sand/photo.webp",
      "width": 737,
      "height": 1600,
      "small": "/adventures/37-shadow-on-rippled-sand/photo-sm.webp",
      "smallWidth": 479
    },
    "exterior": {
      "src": "/adventures/37-shadow-on-rippled-sand/dither.webp",
      "width": 546,
      "height": 404,
      "rect": {
        "x": 0.4139194139194139,
        "y": 0.24752475247524752,
        "width": 0.17216117216117216,
        "height": 0.504950495049505
      },
      "cells": {
        "width": 94,
        "height": 204,
        "gap": 100
      },
      "edge": {
        "band": 9,
        "corner": 12
      }
    },
    "exteriorSmall": {
      "src": "/adventures/37-shadow-on-rippled-sand/dither-sm.webp",
      "width": 176,
      "height": 294,
      "rect": {
        "x": 0.2727272727272727,
        "y": 0.2108843537414966,
        "width": 0.45454545454545453,
        "height": 0.5918367346938775
      },
      "cells": {
        "width": 80,
        "height": 174,
        "gap": 58
      },
      "edge": {
        "band": 5,
        "corner": 6
      }
    }
  },
  {
    "id": "38-midair-on-the-dunes",
    "number": 38,
    "title": "Midair on the dunes",
    "alt": "Anton jumping above the sand with his arms spread under a cloudy sky.",
    "original": {
      "width": 4000,
      "height": 1848
    },
    "photo": {
      "src": "/adventures/38-midair-on-the-dunes/photo.webp",
      "width": 2000,
      "height": 926,
      "small": "/adventures/38-midair-on-the-dunes/photo-sm.webp",
      "smallWidth": 1080
    },
    "exterior": {
      "src": "/adventures/38-midair-on-the-dunes/dither.webp",
      "width": 534,
      "height": 324,
      "rect": {
        "x": 0.24719101123595505,
        "y": 0.30864197530864196,
        "width": 0.5056179775280899,
        "height": 0.38580246913580246
      },
      "cells": {
        "width": 270,
        "height": 125,
        "gap": 99
      },
      "edge": {
        "band": 9,
        "corner": 12
      }
    },
    "exteriorSmall": {
      "src": "/adventures/38-midair-on-the-dunes/dither-sm.webp",
      "width": 176,
      "height": 179,
      "rect": {
        "x": 0.14772727272727273,
        "y": 0.329608938547486,
        "width": 0.7045454545454546,
        "height": 0.31843575418994413
      },
      "cells": {
        "width": 124,
        "height": 57,
        "gap": 63
      },
      "edge": {
        "band": 5,
        "corner": 6
      }
    }
  },
  {
    "id": "39-dune-day-selfie",
    "number": 39,
    "title": "Dune-day selfie",
    "alt": "Anton and his cousin looking up at the camera on the dunes.",
    "original": {
      "width": 3000,
      "height": 4000
    },
    "photo": {
      "src": "/adventures/39-dune-day-selfie/photo.webp",
      "width": 1196,
      "height": 1600,
      "small": "/adventures/39-dune-day-selfie/photo-sm.webp",
      "smallWidth": 777
    },
    "exterior": {
      "src": "/adventures/39-dune-day-selfie/dither.webp",
      "width": 528,
      "height": 387,
      "rect": {
        "x": 0.36553030303030304,
        "y": 0.2558139534883721,
        "width": 0.2689393939393939,
        "height": 0.4909560723514212
      },
      "cells": {
        "width": 142,
        "height": 190,
        "gap": 98
      },
      "edge": {
        "band": 9,
        "corner": 12
      }
    },
    "exteriorSmall": {
      "src": "/adventures/39-dune-day-selfie/dither-sm.webp",
      "width": 176,
      "height": 271,
      "rect": {
        "x": 0.19318181818181818,
        "y": 0.23247232472324722,
        "width": 0.6136363636363636,
        "height": 0.5350553505535055
      },
      "cells": {
        "width": 108,
        "height": 145,
        "gap": 63
      },
      "edge": {
        "band": 5,
        "corner": 6
      }
    }
  },
  {
    "id": "40-above-the-forested-canyon",
    "number": 40,
    "title": "Above the forested canyon",
    "alt": "A sheer pale bluff overlooking a deep evergreen canyon beneath clouds.",
    "original": {
      "width": 4032,
      "height": 3024
    },
    "photo": {
      "src": "/adventures/40-above-the-forested-canyon/photo.webp",
      "width": 2000,
      "height": 1500,
      "small": "/adventures/40-above-the-forested-canyon/photo-sm.webp",
      "smallWidth": 1080
    },
    "exterior": {
      "src": "/adventures/40-above-the-forested-canyon/dither.webp",
      "width": 468,
      "height": 345,
      "rect": {
        "x": 0.24358974358974358,
        "y": 0.18840579710144928,
        "width": 0.5128205128205128,
        "height": 0.5217391304347826
      },
      "cells": {
        "width": 240,
        "height": 180,
        "gap": 100
      },
      "edge": {
        "band": 9,
        "corner": 12
      }
    },
    "exteriorSmall": {
      "src": "/adventures/40-above-the-forested-canyon/dither-sm.webp",
      "width": 176,
      "height": 173,
      "rect": {
        "x": 0.1590909090909091,
        "y": 0.18497109826589594,
        "width": 0.6818181818181818,
        "height": 0.5202312138728323
      },
      "cells": {
        "width": 120,
        "height": 90,
        "gap": 62
      },
      "edge": {
        "band": 5,
        "corner": 6
      }
    }
  },
  {
    "id": "41-two-above-the-canyon",
    "number": 41,
    "title": "Two above the canyon",
    "alt": "Anton and his cousin beside an overlook railing above a forested canyon.",
    "original": {
      "width": 4032,
      "height": 3024
    },
    "photo": {
      "src": "/adventures/41-two-above-the-canyon/photo.webp",
      "width": 2000,
      "height": 1500,
      "small": "/adventures/41-two-above-the-canyon/photo-sm.webp",
      "smallWidth": 1080
    },
    "exterior": {
      "src": "/adventures/41-two-above-the-canyon/dither.webp",
      "width": 506,
      "height": 380,
      "rect": {
        "x": 0.2628458498023715,
        "y": 0.2631578947368421,
        "width": 0.4743083003952569,
        "height": 0.47368421052631576
      },
      "cells": {
        "width": 240,
        "height": 180,
        "gap": 100
      },
      "edge": {
        "band": 9,
        "corner": 12
      }
    },
    "exteriorSmall": {
      "src": "/adventures/41-two-above-the-canyon/dither-sm.webp",
      "width": 176,
      "height": 192,
      "rect": {
        "x": 0.1590909090909091,
        "y": 0.265625,
        "width": 0.6818181818181818,
        "height": 0.46875
      },
      "cells": {
        "width": 120,
        "height": 90,
        "gap": 62
      },
      "edge": {
        "band": 5,
        "corner": 6
      }
    }
  },
  {
    "id": "42-underground-tunnel",
    "number": 42,
    "title": "Underground tunnel",
    "alt": "A dim rough-rock tunnel leading to a small patch of light.",
    "original": {
      "width": 3024,
      "height": 4032
    },
    "photo": {
      "src": "/adventures/42-underground-tunnel/photo.webp",
      "width": 1196,
      "height": 1600,
      "small": "/adventures/42-underground-tunnel/photo-sm.webp",
      "smallWidth": 777
    },
    "exterior": {
      "src": "/adventures/42-underground-tunnel/dither.webp",
      "width": 524,
      "height": 388,
      "rect": {
        "x": 0.36450381679389315,
        "y": 0.25773195876288657,
        "width": 0.27099236641221375,
        "height": 0.4896907216494845
      },
      "cells": {
        "width": 142,
        "height": 190,
        "gap": 98
      },
      "edge": {
        "band": 9,
        "corner": 12
      }
    },
    "exteriorSmall": {
      "src": "/adventures/42-underground-tunnel/dither-sm.webp",
      "width": 176,
      "height": 270,
      "rect": {
        "x": 0.19318181818181818,
        "y": 0.22962962962962963,
        "width": 0.6136363636363636,
        "height": 0.5370370370370371
      },
      "cells": {
        "width": 108,
        "height": 145,
        "gap": 63
      },
      "edge": {
        "band": 5,
        "corner": 6
      }
    }
  },
  {
    "id": "43-red-cliff-selfie",
    "number": 43,
    "title": "Red-cliff selfie",
    "alt": "Anton in front of red cliffs, shade trees, and a picnic area.",
    "original": {
      "width": 4032,
      "height": 3024
    },
    "photo": {
      "src": "/adventures/43-red-cliff-selfie/photo.webp",
      "width": 2000,
      "height": 1500,
      "small": "/adventures/43-red-cliff-selfie/photo-sm.webp",
      "smallWidth": 1080
    },
    "exterior": {
      "src": "/adventures/43-red-cliff-selfie/dither.webp",
      "width": 524,
      "height": 378,
      "rect": {
        "x": 0.27099236641221375,
        "y": 0.25925925925925924,
        "width": 0.4580152671755725,
        "height": 0.47619047619047616
      },
      "cells": {
        "width": 240,
        "height": 180,
        "gap": 100
      },
      "edge": {
        "band": 9,
        "corner": 12
      }
    },
    "exteriorSmall": {
      "src": "/adventures/43-red-cliff-selfie/dither-sm.webp",
      "width": 176,
      "height": 195,
      "rect": {
        "x": 0.1590909090909091,
        "y": 0.26666666666666666,
        "width": 0.6818181818181818,
        "height": 0.46153846153846156
      },
      "cells": {
        "width": 120,
        "height": 90,
        "gap": 62
      },
      "edge": {
        "band": 5,
        "corner": 6
      }
    }
  },
  {
    "id": "44-adobe-lined-street",
    "number": 44,
    "title": "Adobe-lined street",
    "alt": "A leafy tree shading an adobe-lined street beneath a vivid blue sky.",
    "original": {
      "width": 3024,
      "height": 4032
    },
    "photo": {
      "src": "/adventures/44-adobe-lined-street/photo.webp",
      "width": 1196,
      "height": 1600,
      "small": "/adventures/44-adobe-lined-street/photo-sm.webp",
      "smallWidth": 777
    },
    "exterior": {
      "src": "/adventures/44-adobe-lined-street/dither.webp",
      "width": 524,
      "height": 388,
      "rect": {
        "x": 0.36450381679389315,
        "y": 0.25773195876288657,
        "width": 0.27099236641221375,
        "height": 0.4896907216494845
      },
      "cells": {
        "width": 142,
        "height": 190,
        "gap": 98
      },
      "edge": {
        "band": 9,
        "corner": 12
      }
    },
    "exteriorSmall": {
      "src": "/adventures/44-adobe-lined-street/dither-sm.webp",
      "width": 176,
      "height": 270,
      "rect": {
        "x": 0.19318181818181818,
        "y": 0.22962962962962963,
        "width": 0.6136363636363636,
        "height": 0.5370370370370371
      },
      "cells": {
        "width": 108,
        "height": 145,
        "gap": 63
      },
      "edge": {
        "band": 5,
        "corner": 6
      }
    }
  },
  {
    "id": "45-purple-roadside-plant",
    "number": 45,
    "title": "Purple roadside plant",
    "alt": "A dense cluster of gray-green stems with tiny purple blooms in dry ground.",
    "original": {
      "width": 4032,
      "height": 3024
    },
    "photo": {
      "src": "/adventures/45-purple-roadside-plant/photo.webp",
      "width": 2000,
      "height": 1500,
      "small": "/adventures/45-purple-roadside-plant/photo-sm.webp",
      "smallWidth": 1080
    },
    "exterior": {
      "src": "/adventures/45-purple-roadside-plant/dither.webp",
      "width": 520,
      "height": 378,
      "rect": {
        "x": 0.2692307692307692,
        "y": 0.25925925925925924,
        "width": 0.46153846153846156,
        "height": 0.47619047619047616
      },
      "cells": {
        "width": 240,
        "height": 180,
        "gap": 100
      },
      "edge": {
        "band": 9,
        "corner": 12
      }
    },
    "exteriorSmall": {
      "src": "/adventures/45-purple-roadside-plant/dither-sm.webp",
      "width": 176,
      "height": 194,
      "rect": {
        "x": 0.1590909090909091,
        "y": 0.26804123711340205,
        "width": 0.6818181818181818,
        "height": 0.4639175257731959
      },
      "cells": {
        "width": 120,
        "height": 90,
        "gap": 62
      },
      "edge": {
        "band": 5,
        "corner": 6
      }
    }
  },
  {
    "id": "46-selfie-beside-a-cascade",
    "number": 46,
    "title": "Selfie beside a cascade",
    "alt": "Anton smiling in a sun hat beside a cascade and red-brown rocks.",
    "original": {
      "width": 4032,
      "height": 3024
    },
    "photo": {
      "src": "/adventures/46-selfie-beside-a-cascade/photo.webp",
      "width": 2000,
      "height": 1500,
      "small": "/adventures/46-selfie-beside-a-cascade/photo-sm.webp",
      "smallWidth": 1080
    },
    "exterior": {
      "src": "/adventures/46-selfie-beside-a-cascade/dither.webp",
      "width": 524,
      "height": 380,
      "rect": {
        "x": 0.27099236641221375,
        "y": 0.2631578947368421,
        "width": 0.4580152671755725,
        "height": 0.47368421052631576
      },
      "cells": {
        "width": 240,
        "height": 180,
        "gap": 100
      },
      "edge": {
        "band": 9,
        "corner": 12
      }
    },
    "exteriorSmall": {
      "src": "/adventures/46-selfie-beside-a-cascade/dither-sm.webp",
      "width": 176,
      "height": 196,
      "rect": {
        "x": 0.1590909090909091,
        "y": 0.27040816326530615,
        "width": 0.6818181818181818,
        "height": 0.45918367346938777
      },
      "cells": {
        "width": 120,
        "height": 90,
        "gap": 62
      },
      "edge": {
        "band": 5,
        "corner": 6
      }
    }
  },
  {
    "id": "47-turquoise-swimming-hole",
    "number": 47,
    "title": "Turquoise swimming hole",
    "alt": "A clear turquoise pool surrounded by rocky ledges, with floating buoys.",
    "original": {
      "width": 4032,
      "height": 3024
    },
    "photo": {
      "src": "/adventures/47-turquoise-swimming-hole/photo.webp",
      "width": 2000,
      "height": 1500,
      "small": "/adventures/47-turquoise-swimming-hole/photo-sm.webp",
      "smallWidth": 1080
    },
    "exterior": {
      "src": "/adventures/47-turquoise-swimming-hole/dither.webp",
      "width": 480,
      "height": 356,
      "rect": {
        "x": 0.25,
        "y": 0.2443820224719101,
        "width": 0.5,
        "height": 0.5056179775280899
      },
      "cells": {
        "width": 240,
        "height": 180,
        "gap": 100
      },
      "edge": {
        "band": 9,
        "corner": 12
      }
    },
    "exteriorSmall": {
      "src": "/adventures/47-turquoise-swimming-hole/dither-sm.webp",
      "width": 176,
      "height": 177,
      "rect": {
        "x": 0.1590909090909091,
        "y": 0.24293785310734464,
        "width": 0.6818181818181818,
        "height": 0.5084745762711864
      },
      "cells": {
        "width": 120,
        "height": 90,
        "gap": 62
      },
      "edge": {
        "band": 5,
        "corner": 6
      }
    }
  },
  {
    "id": "48-sunlight-on-blue-water",
    "number": 48,
    "title": "Sunlight on blue water",
    "alt": "Sun reflected in deep blue water beside pale rock and a few floating buoys.",
    "original": {
      "width": 4032,
      "height": 3024
    },
    "photo": {
      "src": "/adventures/48-sunlight-on-blue-water/photo.webp",
      "width": 2000,
      "height": 1500,
      "small": "/adventures/48-sunlight-on-blue-water/photo-sm.webp",
      "smallWidth": 1080
    },
    "exterior": {
      "src": "/adventures/48-sunlight-on-blue-water/dither.webp",
      "width": 508,
      "height": 380,
      "rect": {
        "x": 0.2637795275590551,
        "y": 0.2631578947368421,
        "width": 0.47244094488188976,
        "height": 0.47368421052631576
      },
      "cells": {
        "width": 240,
        "height": 180,
        "gap": 100
      },
      "edge": {
        "band": 9,
        "corner": 12
      }
    },
    "exteriorSmall": {
      "src": "/adventures/48-sunlight-on-blue-water/dither-sm.webp",
      "width": 176,
      "height": 194,
      "rect": {
        "x": 0.1590909090909091,
        "y": 0.26804123711340205,
        "width": 0.6818181818181818,
        "height": 0.4639175257731959
      },
      "cells": {
        "width": 120,
        "height": 90,
        "gap": 62
      },
      "edge": {
        "band": 5,
        "corner": 6
      }
    }
  },
  {
    "id": "49-highway-under-open-sky",
    "number": 49,
    "title": "Highway under open sky",
    "alt": "A highway viewed through a windshield under a blue sky scattered with clouds.",
    "original": {
      "width": 4032,
      "height": 3024
    },
    "photo": {
      "src": "/adventures/49-highway-under-open-sky/photo.webp",
      "width": 2000,
      "height": 1500,
      "small": "/adventures/49-highway-under-open-sky/photo-sm.webp",
      "smallWidth": 1080
    },
    "exterior": {
      "src": "/adventures/49-highway-under-open-sky/dither.webp",
      "width": 512,
      "height": 380,
      "rect": {
        "x": 0.265625,
        "y": 0.2631578947368421,
        "width": 0.46875,
        "height": 0.47368421052631576
      },
      "cells": {
        "width": 240,
        "height": 180,
        "gap": 100
      },
      "edge": {
        "band": 9,
        "corner": 12
      }
    },
    "exteriorSmall": {
      "src": "/adventures/49-highway-under-open-sky/dither-sm.webp",
      "width": 176,
      "height": 194,
      "rect": {
        "x": 0.1590909090909091,
        "y": 0.26804123711340205,
        "width": 0.6818181818181818,
        "height": 0.4639175257731959
      },
      "cells": {
        "width": 120,
        "height": 90,
        "gap": 62
      },
      "edge": {
        "band": 5,
        "corner": 6
      }
    }
  },
  {
    "id": "50-last-light-on-the-highway",
    "number": 50,
    "title": "Last light on the highway",
    "alt": "A road curving toward dark hills beneath luminous late-day clouds.",
    "original": {
      "width": 3024,
      "height": 4032
    },
    "photo": {
      "src": "/adventures/50-last-light-on-the-highway/photo.webp",
      "width": 1196,
      "height": 1600,
      "small": "/adventures/50-last-light-on-the-highway/photo-sm.webp",
      "smallWidth": 777
    },
    "exterior": {
      "src": "/adventures/50-last-light-on-the-highway/dither.webp",
      "width": 468,
      "height": 357,
      "rect": {
        "x": 0.3482905982905983,
        "y": 0.23529411764705882,
        "width": 0.3034188034188034,
        "height": 0.5322128851540616
      },
      "cells": {
        "width": 142,
        "height": 190,
        "gap": 98
      },
      "edge": {
        "band": 9,
        "corner": 12
      }
    },
    "exteriorSmall": {
      "src": "/adventures/50-last-light-on-the-highway/dither-sm.webp",
      "width": 176,
      "height": 270,
      "rect": {
        "x": 0.19318181818181818,
        "y": 0.22962962962962963,
        "width": 0.6136363636363636,
        "height": 0.5370370370370371
      },
      "cells": {
        "width": 108,
        "height": 145,
        "gap": 63
      },
      "edge": {
        "band": 5,
        "corner": 6
      }
    }
  }
]

export default scenes
