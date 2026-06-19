import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  cloudinaryDeliveryUrl,
  stripCloudinaryTransforms,
} from "@/lib/cloudinary/delivery-url";

describe("cloudinaryDeliveryUrl", () => {
  it("inserts default transforms after /upload/", () => {
    const url =
      "https://res.cloudinary.com/demo/image/upload/v169/cladly/avatar.jpg";
    const result = cloudinaryDeliveryUrl(url, {
      width: 800,
      crop: "limit",
      format: "auto",
      quality: "auto",
    });

    assert.equal(
      result,
      "https://res.cloudinary.com/demo/image/upload/w_800,c_limit,f_auto,q_auto/v169/cladly/avatar.jpg",
    );
  });

  it("replaces existing transforms", () => {
    const url =
      "https://res.cloudinary.com/demo/image/upload/w_1600,c_scale/v169/cladly/avatar.jpg";

    assert.equal(
      stripCloudinaryTransforms("w_1600,c_scale/v169/cladly/avatar.jpg"),
      "v169/cladly/avatar.jpg",
    );

    assert.equal(
      cloudinaryDeliveryUrl(url, { width: 400, height: 400, crop: "fill" }),
      "https://res.cloudinary.com/demo/image/upload/w_400,h_400,c_fill,f_auto,q_auto/v169/cladly/avatar.jpg",
    );
  });
});
