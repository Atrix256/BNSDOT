import { create, globals } from 'webgpu';
import * as Shared from './Shared.js';

Object.assign(globalThis, globals);

// Import the technique
import progressive_image from "./progressive_image_Module.js"

// Initialize WebGPU
const navigator = { gpu: create(["enable-dawn-features=use_dxc"]) };

const adapter = await navigator.gpu?.requestAdapter();
const device = await adapter?.requestDevice({
    requiredLimits: {  },
    requiredFeatures: [  ],
});
device.pushErrorScope("validation");

let numExecutions = 1;

/* TODO:
provide imported resources or variable values to the technique:
                    progressive_image.buffer_Points = null;
                    progressive_image.buffer_Points_count = 0;
                    progressive_image.buffer_Points_stride = 0;
                Host Variables:
                    progressive_image.variable_MouseState = 0., 0., 0., 0.; // (Float4)
                User Variables (These show in the UI):
                    progressive_image.variable_ShowDensityMap = false; // (Bool)
                    progressive_image.variable_DensityMapTransparency = 0.5; // (Float)
                    progressive_image.variable_Scale = 1.; // (Float)
                    progressive_image.variable_Offset = 0., 0.; // (Float2)
                    progressive_image.variable_FalloffRadius = 0.25; // (Float)
                    progressive_image.variable_FalloffPower = 1.; // (Float)
                    progressive_image.variable_FalloffLevels = 8; // (Uint)
                    progressive_image.variable_ShowFalloff = true; // (Bool)
                    progressive_image.variable_RenderSize = 512, 512; // (Uint2)
                    progressive_image.variable_DrawPointsDispatch = 1024, 1, 1; // (Uint3)

                An example of how to load a texture:
                    const loadedTexture = await Shared.CreateTextureWithPNG(device, "cabinsmall.png", progressive_image.texture_someTexture_usageFlags);
                    progressive_image.texture_someTexture = loadedTexture.texture;
                    progressive_image.texture_someTexture_size = loadedTexture.size;
                    progressive_image.texture_someTexture_format = loadedTexture.format;

                See _GeneratedCode\UnitTests\WebGPU\UnitTestLogic.js for more examples of loading files of various kinds.
*/

for (let frameIndex = 0; frameIndex < numExecutions; ++frameIndex)
{
    // Run the technique
    const encoder = device.createCommandEncoder();
    if (!await progressive_image.Execute(device, encoder, true))
        Shared.LogError("Could not execute progressive_image");

    // Submit the command encoder
    device.queue.submit([encoder.finish()]);

    // Wait for all work to be done
    await device.queue.onSubmittedWorkDone();
}

// Validation errors are test failures
await device.popErrorScope().then((error) => {
    if (error)
        Shared.LogError(`An error occurred during execution: ${error.message}`);
});

// Exit with success
process.exit(0)
