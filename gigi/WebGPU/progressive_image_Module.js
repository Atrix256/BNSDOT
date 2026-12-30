import * as Shared from './Shared.js';

function isNode() {
    return typeof process !== 'undefined' && process.versions?.node;
}

let fs;
let PNG;
if (isNode()) {
    await import('webgpu')
        .then((module) => { Object.assign(globalThis, module.globals); })
        .catch((error) => console.error('Error loading module:', error));

    fs = await import('node:fs');

    await import('pngjs')
        .then((module) => {PNG = module.PNG;})
        .catch((error) => console.error('Error loading module:', error));
}

String.prototype.hashCode = function ()
{
    let hash = 0;
    for (let i = 0; i < this.length; i++)
    {
        let chr = this.charCodeAt(i);
        hash = ((hash << 5) - hash) + chr;
        hash |= 0;
    }
    return hash;
}

class class_progressive_image
{
loadingPromises = new Set();
waitingOnPromises = false;

// -------------------- Shaders
// Shader code for Compute shader "DrawPoints_0", node "DrawPoints"
static ShaderCode_DrawPoints_DrawPoints_0 = `
@binding(1) @group(0) var<storage, read> points : array<vec2<f32>>;

struct Struct_DrawPoints_0CB_std140_0
{
    @align(16) DrawPointsDispatch_0 : vec3<u32>,
    @align(4) FalloffLevels_0 : u32,
    @align(16) FalloffPower_0 : f32,
    @align(4) FalloffRadius_0 : f32,
    @align(8) _padding0_0 : f32,
    @align(4) _padding1_0 : f32,
    @align(16) MouseState_0 : vec4<f32>,
    @align(16) Offset_0 : vec2<f32>,
    @align(8) RenderSize_0 : vec2<u32>,
    @align(16) Scale_0 : f32,
    @align(4) _padding2_0 : f32,
    @align(8) _padding3_0 : f32,
    @align(4) _padding4_0 : f32,
};

@binding(3) @group(0) var<uniform> _DrawPoints_0CB : Struct_DrawPoints_0CB_std140_0;
@binding(0) @group(0) var color : texture_storage_2d</*(color_format)*/, write>;

fn PixelToWorldPos_0( px_0 : vec2<i32>) -> vec2<f32>
{
    return (vec2<f32>(px_0) + vec2<f32>(0.5f)) / vec2<f32>(_DrawPoints_0CB.RenderSize_0) * vec2<f32>(_DrawPoints_0CB.Scale_0) + _DrawPoints_0CB.Offset_0;
}

fn GetWorldPosFalloffLevel_0( worldPos_0 : vec2<f32>) -> i32
{
    return i32(_DrawPoints_0CB.FalloffLevels_0 - u32(i32(clamp(u32(i32(pow(length(PixelToWorldPos_0(vec2<i32>(_DrawPoints_0CB.MouseState_0.xy)) - worldPos_0) / _DrawPoints_0CB.FalloffRadius_0, _DrawPoints_0CB.FalloffPower_0) * f32(_DrawPoints_0CB.FalloffLevels_0))), u32(0), _DrawPoints_0CB.FalloffLevels_0))));
}

fn WorldPosToPixel_0( worldPos_1 : vec2<f32>) -> vec2<i32>
{
    return vec2<i32>((worldPos_1 - _DrawPoints_0CB.Offset_0) / vec2<f32>(_DrawPoints_0CB.Scale_0) * vec2<f32>(_DrawPoints_0CB.RenderSize_0));
}

@compute
@workgroup_size(64, 1, 1)
fn main(@builtin(global_invocation_id) DTid_0 : vec3<u32>)
{
    var threadId_0 : u32 = DTid_0.x;
    var _S1 : vec2<u32> = vec2<u32>(arrayLength(&points), 8);
    var numPoints_0 : u32 = _S1.x;
    var pointsPerThread_0 : u32 = numPoints_0 / _DrawPoints_0CB.DrawPointsDispatch_0.x;
    var _S2 : u32 = pointsPerThread_0 * threadId_0;
    var _S3 : i32 = i32(ceil(_DrawPoints_0CB.Scale_0));
    var _S4 : u32 = numPoints_0 / _DrawPoints_0CB.FalloffLevels_0;
    var i_0 : u32 = u32(0);
    for(;;)
    {
        if(i_0 < pointsPerThread_0)
        {
        }
        else
        {
            break;
        }
        var pointIndex_0 : u32 = _S2 + i_0;
        var _S5 : vec2<f32> = points[pointIndex_0];
        var p_0 : vec2<f32> = _S5;
        p_0[i32(1)] = 1.0f - _S5.y;
        var iy_0 : i32 = i32(-1);
        for(;;)
        {
            if(iy_0 <= _S3)
            {
            }
            else
            {
                break;
            }
            var ix_0 : i32 = i32(-1);
            for(;;)
            {
                if(ix_0 <= _S3)
                {
                }
                else
                {
                    break;
                }
                var worldPos_2 : vec2<f32> = p_0 + vec2<f32>(f32(ix_0), f32(iy_0));
                if(pointIndex_0 >= (u32(GetWorldPosFalloffLevel_0(worldPos_2) + i32(1)) * _S4))
                {
                    ix_0 = ix_0 + i32(1);
                    continue;
                }
                var px_1 : vec2<i32> = WorldPosToPixel_0(worldPos_2);
                var _S6 : bool;
                if(all(px_1 >= vec2<i32>(i32(0))))
                {
                    _S6 = all(vec2<u32>(px_1) < (_DrawPoints_0CB.RenderSize_0));
                }
                else
                {
                    _S6 = false;
                }
                if(_S6)
                {
                    textureStore((color), (vec2<u32>(px_1)), (vec4<f32>(0.0f, 1.0f, 0.0f, 1.0f)));
                }
                ix_0 = ix_0 + i32(1);
            }
            iy_0 = iy_0 + i32(1);
        }
        i_0 = i_0 + u32(1);
    }
    return;
}

`;

// Shader code for Compute shader "DrawDensity_0", node "DrawDensity"
static ShaderCode_DrawDensity_DrawDensity_0 = `
struct Struct_DrawDensity_0CB_std140_0
{
    @align(16) DensityMapTransparency_0 : f32,
    @align(4) FalloffLevels_0 : u32,
    @align(8) FalloffPower_0 : f32,
    @align(4) FalloffRadius_0 : f32,
    @align(16) MouseState_0 : vec4<f32>,
    @align(16) Offset_0 : vec2<f32>,
    @align(8) RenderSize_0 : vec2<u32>,
    @align(16) Scale_0 : f32,
    @align(4) ShowDensityMap_0 : u32,
    @align(8) ShowFalloff_0 : u32,
    @align(4) _padding0_0 : f32,
};

@binding(3) @group(0) var<uniform> _DrawDensity_0CB : Struct_DrawDensity_0CB_std140_0;
@binding(2) @group(0) var _loadedTexture_0 : texture_2d<f32>;

@binding(0) @group(0) var color : texture_storage_2d</*(color_format)*/, write>;

fn PixelToWorldPos_0( px_0 : vec2<i32>) -> vec2<f32>
{
    return (vec2<f32>(px_0) + vec2<f32>(0.5f)) / vec2<f32>(_DrawDensity_0CB.RenderSize_0) * vec2<f32>(_DrawDensity_0CB.Scale_0) + _DrawDensity_0CB.Offset_0;
}

fn GetWorldPosFalloffLevel_0( worldPos_0 : vec2<f32>) -> i32
{
    return i32(_DrawDensity_0CB.FalloffLevels_0 - u32(i32(clamp(u32(i32(pow(length(PixelToWorldPos_0(vec2<i32>(_DrawDensity_0CB.MouseState_0.xy)) - worldPos_0) / _DrawDensity_0CB.FalloffRadius_0, _DrawDensity_0CB.FalloffPower_0) * f32(_DrawDensity_0CB.FalloffLevels_0))), u32(0), _DrawDensity_0CB.FalloffLevels_0))));
}

@compute
@workgroup_size(8, 8, 1)
fn main(@builtin(global_invocation_id) DTid_0 : vec3<u32>)
{
    var px_1 : vec2<u32> = DTid_0.xy;
    var pxWorldPos_0 : vec2<f32> = PixelToWorldPos_0(vec2<i32>(px_1));
    var c_0 : vec3<f32> = vec3<f32>(0.0f, 0.0f, 0.0f);
    if(bool(_DrawDensity_0CB.ShowDensityMap_0))
    {
        var densitySize_0 : vec2<u32>;
        var _S1 : u32 = densitySize_0[i32(0)];
        var _S2 : u32 = densitySize_0[i32(1)];
        {var dim = textureDimensions((_loadedTexture_0));((_S1)) = dim.x;((_S2)) = dim.y;};
        densitySize_0[i32(0)] = _S1;
        densitySize_0[i32(1)] = _S2;
        var _S3 : vec2<u32> = vec2<u32>(vec2<i32>(pxWorldPos_0 * vec2<f32>(densitySize_0))) % densitySize_0;
        var _S4 : vec3<i32> = vec3<i32>(vec3<u32>(vec2<u32>(vec2<i32>(_S3)), u32(0)));
        c_0 = vec3<f32>(mix((textureLoad((_loadedTexture_0), ((_S4)).xy, ((_S4)).z)).x, 1.0f, _DrawDensity_0CB.DensityMapTransparency_0));
    }
    if(bool(_DrawDensity_0CB.ShowFalloff_0))
    {
        c_0[i32(0)] = f32(GetWorldPosFalloffLevel_0(pxWorldPos_0)) / f32(_DrawDensity_0CB.FalloffLevels_0);
    }
    textureStore((color), (px_1), (vec4<f32>(c_0, 1.0f)));
    return;
}

`;

// -------------------- Private Members

// Texture DrawPoints_color_ReadOnly : This is a read only texture copy to help get around read-write storage texture format limitations.
texture_DrawPoints_color_ReadOnly = null;
texture_DrawPoints_color_ReadOnly_size = [0, 0, 0];
texture_DrawPoints_color_ReadOnly_format = "";
texture_DrawPoints_color_ReadOnly_usageFlags = GPUTextureUsage.COPY_DST | GPUTextureUsage.COPY_SRC | GPUTextureUsage.STORAGE_BINDING;

// Texture DrawDensity_color_ReadOnly : This is a read only texture copy to help get around read-write storage texture format limitations.
texture_DrawDensity_color_ReadOnly = null;
texture_DrawDensity_color_ReadOnly_size = [0, 0, 0];
texture_DrawDensity_color_ReadOnly_format = "";
texture_DrawDensity_color_ReadOnly_usageFlags = GPUTextureUsage.COPY_DST | GPUTextureUsage.COPY_SRC | GPUTextureUsage.STORAGE_BINDING;

// Constant buffer _DrawPoints_0CB
constantBuffer__DrawPoints_0CB = null;
constantBuffer__DrawPoints_0CB_size = 80;
constantBuffer__DrawPoints_0CB_usageFlags = GPUBufferUsage.COPY_DST | GPUBufferUsage.UNIFORM;

// Texture _loadedTexture_0 : Loaded from: blobnoise.png
texture__loadedTexture_0 = null;
texture__loadedTexture_0_size = [0, 0, 0];
texture__loadedTexture_0_format = "";
texture__loadedTexture_0_usageFlags = GPUTextureUsage.COPY_DST | GPUTextureUsage.COPY_SRC | GPUTextureUsage.TEXTURE_BINDING;

// Constant buffer _DrawDensity_0CB
constantBuffer__DrawDensity_0CB = null;
constantBuffer__DrawDensity_0CB_size = 64;
constantBuffer__DrawDensity_0CB_usageFlags = GPUBufferUsage.COPY_DST | GPUBufferUsage.UNIFORM;

// Compute Shader DrawDensity
Hash_Compute_DrawDensity = 0;
ShaderModule_Compute_DrawDensity = null;
BindGroupLayout_Compute_DrawDensity = null;
PipelineLayout_Compute_DrawDensity = null;
Pipeline_Compute_DrawDensity = null;

// Compute Shader DrawPoints
Hash_Compute_DrawPoints = 0;
ShaderModule_Compute_DrawPoints = null;
BindGroupLayout_Compute_DrawPoints = null;
PipelineLayout_Compute_DrawPoints = null;
Pipeline_Compute_DrawPoints = null;

// -------------------- Imported Members

// Buffer Points
buffer_Points = null;
buffer_Points_count = 0;
buffer_Points_stride = 0;
buffer_Points_usageFlags = GPUBufferUsage.COPY_DST | GPUBufferUsage.STORAGE;

// -------------------- Exported Members

// Texture Color
texture_Color = null;
texture_Color_size = [0, 0, 0];
texture_Color_format = "";
texture_Color_usageFlags = GPUTextureUsage.COPY_DST | GPUTextureUsage.COPY_SRC | GPUTextureUsage.STORAGE_BINDING;

// -------------------- Public Variables

variable_ShowDensityMap = false;
variableDefault_ShowDensityMap = false;
variableChanged_ShowDensityMap = false;
variable_DensityMapTransparency = 0.5;
variableDefault_DensityMapTransparency = 0.5;
variableChanged_DensityMapTransparency = false;
variable_Scale = 1.;
variableDefault_Scale = 1.;
variableChanged_Scale = false;
variable_Offset = [ 0., 0. ];
variableDefault_Offset = [ 0., 0. ];
variableChanged_Offset = [ false, false ];
variable_FalloffRadius = 0.25;
variableDefault_FalloffRadius = 0.25;
variableChanged_FalloffRadius = false;
variable_FalloffPower = 1.;
variableDefault_FalloffPower = 1.;
variableChanged_FalloffPower = false;
variable_FalloffLevels = 8;
variableDefault_FalloffLevels = 8;
variableChanged_FalloffLevels = false;
variable_ShowFalloff = true;
variableDefault_ShowFalloff = true;
variableChanged_ShowFalloff = false;
variable_MouseState = [ 0., 0., 0., 0. ];
variableDefault_MouseState = [ 0., 0., 0., 0. ];
variableChanged_MouseState = [ false, false, false, false ];
variable_RenderSize = [ 512, 512 ];
variableDefault_RenderSize = [ 512, 512 ];
variableChanged_RenderSize = [ false, false ];
variable_DrawPointsDispatch = [ 1024, 1, 1 ];
variableDefault_DrawPointsDispatch = [ 1024, 1, 1 ];
variableChanged_DrawPointsDispatch = [ false, false, false ];

// -------------------- Structs

static StructOffsets__DrawPoints_0CB =
{
    DrawPointsDispatch_0: 0,
    DrawPointsDispatch_1: 4,
    DrawPointsDispatch_2: 8,
    FalloffLevels: 12,
    FalloffPower: 16,
    FalloffRadius: 20,
    _padding0: 24,
    _padding1: 28,
    MouseState_0: 32,
    MouseState_1: 36,
    MouseState_2: 40,
    MouseState_3: 44,
    Offset_0: 48,
    Offset_1: 52,
    RenderSize_0: 56,
    RenderSize_1: 60,
    Scale: 64,
    _padding2: 68,
    _padding3: 72,
    _padding4: 76,
    _size: 80,
}

static StructOffsets__DrawDensity_0CB =
{
    DensityMapTransparency: 0,
    FalloffLevels: 4,
    FalloffPower: 8,
    FalloffRadius: 12,
    MouseState_0: 16,
    MouseState_1: 20,
    MouseState_2: 24,
    MouseState_3: 28,
    Offset_0: 32,
    Offset_1: 36,
    RenderSize_0: 40,
    RenderSize_1: 44,
    Scale: 48,
    ShowDensityMap: 52,
    ShowFalloff: 56,
    _padding0: 60,
    _size: 64,
}


async SetVarsBefore()
{

}

async SetVarsAfter()
{

}

async ValidateImports()
{
    // Validate buffer Points
    if (this.buffer_Points === null)
    {
        Shared.LogError("Imported resource buffer_Points was not provided");
        return false;
    }

    return true;
}

async Init(device, encoder, useBlockingAPIs)
{
    // Handle (re)creation of texture Color
    {
        const baseSize = [ this.variable_RenderSize[0], this.variable_RenderSize[1], 1];
        const desiredSize = [
            Math.floor(((parseInt(baseSize[0]) + 0) * 1) / 1) + 0,
            Math.floor(((parseInt(baseSize[1]) + 0) * 1) / 1) + 0,
            Math.floor(((parseInt(baseSize[2]) + 0) * 1) / 1) + 0
        ];
        const desiredFormat = "rgba8unorm-srgb";
        if (this.texture_Color !== null && (this.texture_Color_format != desiredFormat || this.texture_Color_size[0] != desiredSize[0] || this.texture_Color_size[1] != desiredSize[1] || this.texture_Color_size[2] != desiredSize[2]))
        {
            this.texture_Color.destroy();
            this.texture_Color = null;
        }

        if (this.texture_Color === null)
        {
            this.texture_Color_size = desiredSize.slice();
            this.texture_Color_format = desiredFormat;

            let viewFormats = [];
            if (Shared.IsSRGBFormat(this.texture_Color_format))
                viewFormats.push(this.texture_Color_format);

            this.texture_Color = device.createTexture({
                label: "texture progressive_image.Color",
                size: this.texture_Color_size,
                format: Shared.GetNonSRGBFormat(this.texture_Color_format),
                usage: this.texture_Color_usageFlags,
                viewFormats: viewFormats,
            });
        }
    }

    // Handle (re)creation of texture DrawPoints_color_ReadOnly
    {
        const baseSize = this.texture_Color_size.slice();
        const desiredSize = [
            Math.floor(((parseInt(baseSize[0]) + 0) * 1) / 1) + 0,
            Math.floor(((parseInt(baseSize[1]) + 0) * 1) / 1) + 0,
            Math.floor(((parseInt(baseSize[2]) + 0) * 1) / 1) + 0
        ];
        const desiredFormat = this.texture_Color_format;
        if (this.texture_DrawPoints_color_ReadOnly !== null && (this.texture_DrawPoints_color_ReadOnly_format != desiredFormat || this.texture_DrawPoints_color_ReadOnly_size[0] != desiredSize[0] || this.texture_DrawPoints_color_ReadOnly_size[1] != desiredSize[1] || this.texture_DrawPoints_color_ReadOnly_size[2] != desiredSize[2]))
        {
            this.texture_DrawPoints_color_ReadOnly.destroy();
            this.texture_DrawPoints_color_ReadOnly = null;
        }

        if (this.texture_DrawPoints_color_ReadOnly === null)
        {
            this.texture_DrawPoints_color_ReadOnly_size = desiredSize.slice();
            this.texture_DrawPoints_color_ReadOnly_format = desiredFormat;

            let viewFormats = [];
            if (Shared.IsSRGBFormat(this.texture_DrawPoints_color_ReadOnly_format))
                viewFormats.push(this.texture_DrawPoints_color_ReadOnly_format);

            this.texture_DrawPoints_color_ReadOnly = device.createTexture({
                label: "texture progressive_image.DrawPoints_color_ReadOnly",
                size: this.texture_DrawPoints_color_ReadOnly_size,
                format: Shared.GetNonSRGBFormat(this.texture_DrawPoints_color_ReadOnly_format),
                usage: this.texture_DrawPoints_color_ReadOnly_usageFlags,
                viewFormats: viewFormats,
            });
        }
    }

    // Handle (re)creation of texture DrawDensity_color_ReadOnly
    {
        const baseSize = this.texture_Color_size.slice();
        const desiredSize = [
            Math.floor(((parseInt(baseSize[0]) + 0) * 1) / 1) + 0,
            Math.floor(((parseInt(baseSize[1]) + 0) * 1) / 1) + 0,
            Math.floor(((parseInt(baseSize[2]) + 0) * 1) / 1) + 0
        ];
        const desiredFormat = this.texture_Color_format;
        if (this.texture_DrawDensity_color_ReadOnly !== null && (this.texture_DrawDensity_color_ReadOnly_format != desiredFormat || this.texture_DrawDensity_color_ReadOnly_size[0] != desiredSize[0] || this.texture_DrawDensity_color_ReadOnly_size[1] != desiredSize[1] || this.texture_DrawDensity_color_ReadOnly_size[2] != desiredSize[2]))
        {
            this.texture_DrawDensity_color_ReadOnly.destroy();
            this.texture_DrawDensity_color_ReadOnly = null;
        }

        if (this.texture_DrawDensity_color_ReadOnly === null)
        {
            this.texture_DrawDensity_color_ReadOnly_size = desiredSize.slice();
            this.texture_DrawDensity_color_ReadOnly_format = desiredFormat;

            let viewFormats = [];
            if (Shared.IsSRGBFormat(this.texture_DrawDensity_color_ReadOnly_format))
                viewFormats.push(this.texture_DrawDensity_color_ReadOnly_format);

            this.texture_DrawDensity_color_ReadOnly = device.createTexture({
                label: "texture progressive_image.DrawDensity_color_ReadOnly",
                size: this.texture_DrawDensity_color_ReadOnly_size,
                format: Shared.GetNonSRGBFormat(this.texture_DrawDensity_color_ReadOnly_format),
                usage: this.texture_DrawDensity_color_ReadOnly_usageFlags,
                viewFormats: viewFormats,
            });
        }
    }

    // Load texture _loadedTexture_0 from "blobnoise.png"
    if (this.texture__loadedTexture_0 === null)
    {
        const loadedTex = await Shared.CreateTextureWithPNG(device, "./assets/blobnoise.png", this.texture__loadedTexture_0_usageFlags, "2d");
        this.texture__loadedTexture_0 = loadedTex.texture;
        this.texture__loadedTexture_0_size = loadedTex.size;
        this.texture__loadedTexture_0_format = "rgba8unorm";
        this.texture__loadedTexture_0_usageFlags = loadedTex.usageFlags;
    }
    // (Re)create compute shader DrawDensity
    {
        const bindGroupEntries =
        [
            {
                // color
                binding: 0,
                visibility: GPUShaderStage.COMPUTE,
                storageTexture : { access: "write-only", format: Shared.GetNonSRGBFormat(this.texture_Color_format), viewDimension: "2d" }
            },
            {
                // colorReadOnly
                binding: 1,
                visibility: GPUShaderStage.COMPUTE,
                storageTexture : { access: "read-only", format: Shared.GetNonSRGBFormat(this.texture_DrawDensity_color_ReadOnly_format), viewDimension: "2d" }
            },
            {
                // _loadedTexture_0
                binding: 2,
                visibility: GPUShaderStage.COMPUTE,
                texture : { viewDimension: "2d", sampleType: Shared.GetTextureFormatInfo(this.texture__loadedTexture_0_format).sampleType }
            },
            {
                // _DrawDensity_0CB
                binding: 3,
                visibility: GPUShaderStage.COMPUTE,
                buffer: { type: "uniform" }
            },
        ];

        let hashString = JSON.stringify(bindGroupEntries);
        const newHash = hashString.hashCode();

        if (this.ShaderModule_Compute_DrawDensity === null || newHash !== this.Hash_Compute_DrawDensity)
        {
            this.Hash_Compute_DrawDensity = newHash;

            let shaderCode = class_progressive_image.ShaderCode_DrawDensity_DrawDensity_0;
            shaderCode = shaderCode.replace("/*(color_format)*/", Shared.GetNonSRGBFormat(this.texture_Color_format));
            shaderCode = shaderCode.replace("/*(colorReadOnly_format)*/", Shared.GetNonSRGBFormat(this.texture_DrawDensity_color_ReadOnly_format));

            this.ShaderModule_Compute_DrawDensity = device.createShaderModule({ code: shaderCode, label: "Compute Shader DrawDensity"});
            this.BindGroupLayout_Compute_DrawDensity = device.createBindGroupLayout({
                label: "Compute Bind Group Layout DrawDensity",
                entries: bindGroupEntries
            });

            this.PipelineLayout_Compute_DrawDensity = device.createPipelineLayout({
                label: "Compute Pipeline Layout DrawDensity",
                bindGroupLayouts: [this.BindGroupLayout_Compute_DrawDensity],
            });

            if (useBlockingAPIs)
            {
                this.Pipeline_Compute_DrawDensity = device.createComputePipeline({
                    label: "Compute Pipeline DrawDensity",
                    layout: this.PipelineLayout_Compute_DrawDensity,
                    compute: {
                        module: this.ShaderModule_Compute_DrawDensity,
                        entryPoint: "main",
                    }
                });
            }
            else
            {
                this.loadingPromises.add("DrawDensity");

                device.createComputePipelineAsync({
                    label: "Compute Pipeline DrawDensity",
                    layout: this.PipelineLayout_Compute_DrawDensity,
                    compute: {
                        module: this.ShaderModule_Compute_DrawDensity,
                        entryPoint: "main",
                    }
                }).then( handle => { this.Pipeline_Compute_DrawDensity = handle; this.loadingPromises.delete("DrawDensity"); } );
            }
        }
    }

    // (Re)create compute shader DrawPoints
    {
        const bindGroupEntries =
        [
            {
                // color
                binding: 0,
                visibility: GPUShaderStage.COMPUTE,
                storageTexture : { access: "write-only", format: Shared.GetNonSRGBFormat(this.texture_Color_format), viewDimension: "2d" }
            },
            {
                // points
                binding: 1,
                visibility: GPUShaderStage.COMPUTE,
                buffer: { type: "read-only-storage" }
            },
            {
                // colorReadOnly
                binding: 2,
                visibility: GPUShaderStage.COMPUTE,
                storageTexture : { access: "read-only", format: Shared.GetNonSRGBFormat(this.texture_DrawPoints_color_ReadOnly_format), viewDimension: "2d" }
            },
            {
                // _DrawPoints_0CB
                binding: 3,
                visibility: GPUShaderStage.COMPUTE,
                buffer: { type: "uniform" }
            },
        ];

        let hashString = JSON.stringify(bindGroupEntries);
        const newHash = hashString.hashCode();

        if (this.ShaderModule_Compute_DrawPoints === null || newHash !== this.Hash_Compute_DrawPoints)
        {
            this.Hash_Compute_DrawPoints = newHash;

            let shaderCode = class_progressive_image.ShaderCode_DrawPoints_DrawPoints_0;
            shaderCode = shaderCode.replace("/*(color_format)*/", Shared.GetNonSRGBFormat(this.texture_Color_format));
            shaderCode = shaderCode.replace("/*(colorReadOnly_format)*/", Shared.GetNonSRGBFormat(this.texture_DrawPoints_color_ReadOnly_format));

            this.ShaderModule_Compute_DrawPoints = device.createShaderModule({ code: shaderCode, label: "Compute Shader DrawPoints"});
            this.BindGroupLayout_Compute_DrawPoints = device.createBindGroupLayout({
                label: "Compute Bind Group Layout DrawPoints",
                entries: bindGroupEntries
            });

            this.PipelineLayout_Compute_DrawPoints = device.createPipelineLayout({
                label: "Compute Pipeline Layout DrawPoints",
                bindGroupLayouts: [this.BindGroupLayout_Compute_DrawPoints],
            });

            if (useBlockingAPIs)
            {
                this.Pipeline_Compute_DrawPoints = device.createComputePipeline({
                    label: "Compute Pipeline DrawPoints",
                    layout: this.PipelineLayout_Compute_DrawPoints,
                    compute: {
                        module: this.ShaderModule_Compute_DrawPoints,
                        entryPoint: "main",
                    }
                });
            }
            else
            {
                this.loadingPromises.add("DrawPoints");

                device.createComputePipelineAsync({
                    label: "Compute Pipeline DrawPoints",
                    layout: this.PipelineLayout_Compute_DrawPoints,
                    compute: {
                        module: this.ShaderModule_Compute_DrawPoints,
                        entryPoint: "main",
                    }
                }).then( handle => { this.Pipeline_Compute_DrawPoints = handle; this.loadingPromises.delete("DrawPoints"); } );
            }
        }
    }

}

async FillEncoder(device, encoder)
{
    encoder.pushDebugGroup("progressive_image.Color");

    encoder.popDebugGroup(); // "progressive_image.Color"

    encoder.pushDebugGroup("progressive_image.Points");

    encoder.popDebugGroup(); // "progressive_image.Points"

    encoder.pushDebugGroup("progressive_image.DrawPoints_color_ReadOnly");

    encoder.popDebugGroup(); // "progressive_image.DrawPoints_color_ReadOnly"

    encoder.pushDebugGroup("progressive_image.DrawDensity_color_ReadOnly");

    encoder.popDebugGroup(); // "progressive_image.DrawDensity_color_ReadOnly"

    encoder.pushDebugGroup("progressive_image.Copy_DrawDensity_color");

    // Copy texture Color to texture DrawDensity_color_ReadOnly
    {
        const numMips = Math.min(this.texture_Color.mipLevelCount, this.texture_DrawDensity_color_ReadOnly.mipLevelCount);

        for (let mipIndex = 0; mipIndex < numMips; ++mipIndex)
        {
            const mipWidth = Math.max(this.texture_Color.width >> mipIndex, 1);
            const mipHeight = Math.max(this.texture_Color.height >> mipIndex, 1);
            let mipDepth = this.texture_Color.depthOrArrayLayers;

            if (this.texture_Color.dimension == "3d")
                mipDepth = Math.max(mipDepth >> mipIndex, 1);

            encoder.copyTextureToTexture(
                { texture: this.texture_Color, mipLevel: mipIndex },
                { texture: this.texture_DrawDensity_color_ReadOnly, mipLevel: mipIndex },
                {
                    width: mipWidth,
                    height: mipHeight,
                    depthOrArrayLayers: mipDepth,
                }
            );
        }
    }

    encoder.popDebugGroup(); // "progressive_image.Copy_DrawDensity_color"

    encoder.pushDebugGroup("progressive_image._DrawPoints_0CB");

    // Create constant buffer _DrawPoints_0CB
    if (this.constantBuffer__DrawPoints_0CB === null)
    {
        this.constantBuffer__DrawPoints_0CB = device.createBuffer({
            label: "progressive_image._DrawPoints_0CB",
            size: Shared.Align(16, this.constructor.StructOffsets__DrawPoints_0CB._size),
            usage: this.constantBuffer__DrawPoints_0CB_usageFlags,
        });
    }

    // Upload values to constant buffer _DrawPoints_0CB
    {
        const bufferCPU = new ArrayBuffer(Shared.Align(16, this.constructor.StructOffsets__DrawPoints_0CB._size));
        const view = new DataView(bufferCPU);
        view.setUint32(this.constructor.StructOffsets__DrawPoints_0CB.DrawPointsDispatch_0, this.variable_DrawPointsDispatch[0], true);
        view.setUint32(this.constructor.StructOffsets__DrawPoints_0CB.DrawPointsDispatch_1, this.variable_DrawPointsDispatch[1], true);
        view.setUint32(this.constructor.StructOffsets__DrawPoints_0CB.DrawPointsDispatch_2, this.variable_DrawPointsDispatch[2], true);
        view.setUint32(this.constructor.StructOffsets__DrawPoints_0CB.FalloffLevels, this.variable_FalloffLevels, true);
        view.setFloat32(this.constructor.StructOffsets__DrawPoints_0CB.FalloffPower, this.variable_FalloffPower, true);
        view.setFloat32(this.constructor.StructOffsets__DrawPoints_0CB.FalloffRadius, this.variable_FalloffRadius, true);
        view.setFloat32(this.constructor.StructOffsets__DrawPoints_0CB.MouseState_0, this.variable_MouseState[0], true);
        view.setFloat32(this.constructor.StructOffsets__DrawPoints_0CB.MouseState_1, this.variable_MouseState[1], true);
        view.setFloat32(this.constructor.StructOffsets__DrawPoints_0CB.MouseState_2, this.variable_MouseState[2], true);
        view.setFloat32(this.constructor.StructOffsets__DrawPoints_0CB.MouseState_3, this.variable_MouseState[3], true);
        view.setFloat32(this.constructor.StructOffsets__DrawPoints_0CB.Offset_0, this.variable_Offset[0], true);
        view.setFloat32(this.constructor.StructOffsets__DrawPoints_0CB.Offset_1, this.variable_Offset[1], true);
        view.setUint32(this.constructor.StructOffsets__DrawPoints_0CB.RenderSize_0, this.variable_RenderSize[0], true);
        view.setUint32(this.constructor.StructOffsets__DrawPoints_0CB.RenderSize_1, this.variable_RenderSize[1], true);
        view.setFloat32(this.constructor.StructOffsets__DrawPoints_0CB.Scale, this.variable_Scale, true);
        device.queue.writeBuffer(this.constantBuffer__DrawPoints_0CB, 0, bufferCPU);
    }

    encoder.popDebugGroup(); // "progressive_image._DrawPoints_0CB"

    encoder.pushDebugGroup("progressive_image._loadedTexture_0");

    encoder.popDebugGroup(); // "progressive_image._loadedTexture_0"

    encoder.pushDebugGroup("progressive_image._DrawDensity_0CB");

    // Create constant buffer _DrawDensity_0CB
    if (this.constantBuffer__DrawDensity_0CB === null)
    {
        this.constantBuffer__DrawDensity_0CB = device.createBuffer({
            label: "progressive_image._DrawDensity_0CB",
            size: Shared.Align(16, this.constructor.StructOffsets__DrawDensity_0CB._size),
            usage: this.constantBuffer__DrawDensity_0CB_usageFlags,
        });
    }

    // Upload values to constant buffer _DrawDensity_0CB
    {
        const bufferCPU = new ArrayBuffer(Shared.Align(16, this.constructor.StructOffsets__DrawDensity_0CB._size));
        const view = new DataView(bufferCPU);
        view.setFloat32(this.constructor.StructOffsets__DrawDensity_0CB.DensityMapTransparency, this.variable_DensityMapTransparency, true);
        view.setUint32(this.constructor.StructOffsets__DrawDensity_0CB.FalloffLevels, this.variable_FalloffLevels, true);
        view.setFloat32(this.constructor.StructOffsets__DrawDensity_0CB.FalloffPower, this.variable_FalloffPower, true);
        view.setFloat32(this.constructor.StructOffsets__DrawDensity_0CB.FalloffRadius, this.variable_FalloffRadius, true);
        view.setFloat32(this.constructor.StructOffsets__DrawDensity_0CB.MouseState_0, this.variable_MouseState[0], true);
        view.setFloat32(this.constructor.StructOffsets__DrawDensity_0CB.MouseState_1, this.variable_MouseState[1], true);
        view.setFloat32(this.constructor.StructOffsets__DrawDensity_0CB.MouseState_2, this.variable_MouseState[2], true);
        view.setFloat32(this.constructor.StructOffsets__DrawDensity_0CB.MouseState_3, this.variable_MouseState[3], true);
        view.setFloat32(this.constructor.StructOffsets__DrawDensity_0CB.Offset_0, this.variable_Offset[0], true);
        view.setFloat32(this.constructor.StructOffsets__DrawDensity_0CB.Offset_1, this.variable_Offset[1], true);
        view.setUint32(this.constructor.StructOffsets__DrawDensity_0CB.RenderSize_0, this.variable_RenderSize[0], true);
        view.setUint32(this.constructor.StructOffsets__DrawDensity_0CB.RenderSize_1, this.variable_RenderSize[1], true);
        view.setFloat32(this.constructor.StructOffsets__DrawDensity_0CB.Scale, this.variable_Scale, true);
        view.setUint32(this.constructor.StructOffsets__DrawDensity_0CB.ShowDensityMap, (this.variable_ShowDensityMap === true ? 1 : 0), true);
        view.setUint32(this.constructor.StructOffsets__DrawDensity_0CB.ShowFalloff, (this.variable_ShowFalloff === true ? 1 : 0), true);
        device.queue.writeBuffer(this.constantBuffer__DrawDensity_0CB, 0, bufferCPU);
    }

    encoder.popDebugGroup(); // "progressive_image._DrawDensity_0CB"

    encoder.pushDebugGroup("progressive_image.DrawDensity");

    // Run compute shader DrawDensity
    {
        const bindGroup = device.createBindGroup({
            label: "Compute Bind Group DrawDensity",
            layout: this.BindGroupLayout_Compute_DrawDensity,
            entries: [
                {
                    // color
                    binding: 0,
                    resource: this.texture_Color.createView({ dimension: "2d", mipLevelCount: 1, baseMipLevel: 0 })
                },
                {
                    // colorReadOnly
                    binding: 1,
                    resource: this.texture_DrawDensity_color_ReadOnly.createView({ dimension: "2d", mipLevelCount: 1, baseMipLevel: 0 })
                },
                {
                    // _loadedTexture_0
                    binding: 2,
                    resource: this.texture__loadedTexture_0.createView({ dimension: "2d", format: this.texture__loadedTexture_0_format, usage: GPUTextureUsage.TEXTURE_BINDING })
                },
                {
                    // _DrawDensity_0CB
                    binding: 3,
                    resource: { buffer: this.constantBuffer__DrawDensity_0CB }
                },
            ]
        });

        // Calculate dispatch size
        const baseDispatchSize = this.texture_Color_size;
        const dispatchSize = [
            Math.floor((Math.floor(((parseInt(baseDispatchSize[0]) + 0) * 1) / 1) + 0 + 8 - 1) / 8),
            Math.floor((Math.floor(((parseInt(baseDispatchSize[1]) + 0) * 1) / 1) + 0 + 8 - 1) / 8),
            Math.floor((Math.floor(((parseInt(baseDispatchSize[2]) + 0) * 1) / 1) + 0 + 1 - 1) / 1)
        ];

        if (this.Pipeline_Compute_DrawDensity !== null)
        {
            const computePass = encoder.beginComputePass();
                computePass.setPipeline(this.Pipeline_Compute_DrawDensity);
                computePass.setBindGroup(0, bindGroup);
                computePass.dispatchWorkgroups(dispatchSize[0], dispatchSize[1], dispatchSize[2]);
            computePass.end();
        }
    }

    encoder.popDebugGroup(); // "progressive_image.DrawDensity"

    encoder.pushDebugGroup("progressive_image.Copy_DrawPoints_color");

    // Copy texture Color to texture DrawPoints_color_ReadOnly
    {
        const numMips = Math.min(this.texture_Color.mipLevelCount, this.texture_DrawPoints_color_ReadOnly.mipLevelCount);

        for (let mipIndex = 0; mipIndex < numMips; ++mipIndex)
        {
            const mipWidth = Math.max(this.texture_Color.width >> mipIndex, 1);
            const mipHeight = Math.max(this.texture_Color.height >> mipIndex, 1);
            let mipDepth = this.texture_Color.depthOrArrayLayers;

            if (this.texture_Color.dimension == "3d")
                mipDepth = Math.max(mipDepth >> mipIndex, 1);

            encoder.copyTextureToTexture(
                { texture: this.texture_Color, mipLevel: mipIndex },
                { texture: this.texture_DrawPoints_color_ReadOnly, mipLevel: mipIndex },
                {
                    width: mipWidth,
                    height: mipHeight,
                    depthOrArrayLayers: mipDepth,
                }
            );
        }
    }

    encoder.popDebugGroup(); // "progressive_image.Copy_DrawPoints_color"

    encoder.pushDebugGroup("progressive_image.DrawPoints");

    // Run compute shader DrawPoints
    {
        const bindGroup = device.createBindGroup({
            label: "Compute Bind Group DrawPoints",
            layout: this.BindGroupLayout_Compute_DrawPoints,
            entries: [
                {
                    // color
                    binding: 0,
                    resource: this.texture_Color.createView({ dimension: "2d", mipLevelCount: 1, baseMipLevel: 0 })
                },
                {
                    // points
                    binding: 1,
                    resource: { buffer: this.buffer_Points }
                },
                {
                    // colorReadOnly
                    binding: 2,
                    resource: this.texture_DrawPoints_color_ReadOnly.createView({ dimension: "2d", mipLevelCount: 1, baseMipLevel: 0 })
                },
                {
                    // _DrawPoints_0CB
                    binding: 3,
                    resource: { buffer: this.constantBuffer__DrawPoints_0CB }
                },
            ]
        });

        // Calculate dispatch size

        const baseDispatchSize = [ this.variable_DrawPointsDispatch[0], this.variable_DrawPointsDispatch[1], this.variable_DrawPointsDispatch[2] ];
        const dispatchSize = [
            Math.floor((Math.floor(((parseInt(baseDispatchSize[0]) + 0) * 1) / 1) + 0 + 64 - 1) / 64),
            Math.floor((Math.floor(((parseInt(baseDispatchSize[1]) + 0) * 1) / 1) + 0 + 1 - 1) / 1),
            Math.floor((Math.floor(((parseInt(baseDispatchSize[2]) + 0) * 1) / 1) + 0 + 1 - 1) / 1)
        ];

        if (this.Pipeline_Compute_DrawPoints !== null)
        {
            const computePass = encoder.beginComputePass();
                computePass.setPipeline(this.Pipeline_Compute_DrawPoints);
                computePass.setBindGroup(0, bindGroup);
                computePass.dispatchWorkgroups(dispatchSize[0], dispatchSize[1], dispatchSize[2]);
            computePass.end();
        }
    }

    encoder.popDebugGroup(); // "progressive_image.DrawPoints"

}

/*
When useBlockingAPIs is false, this function works differently:
1) When first called, it does frame start SetVariables, and starts asynchronous operations.
2) If any async operations are in flight, it exits out.
3) When this function is called again, if there are still async operations in flight it will do nothing.
4) if there are not async operations in flight, it will add passes to the encoder and do end frame SetVariables.

This dance is needed because we don't want to block the main thread in browsers.
However, some logic in the render graph may only happen during the first execution (driven by variables) which
could cause it never to happen if the async operation took longer than one Execute() call, and the start frame
set variables were allowed to be called more than once before execution, or the end frame variables were allowed
to be called at all.

When useBlockingAPIs is true, this function does everything every frame, blocking as needed.
Node.js has useBlockingAPIs=true to simplify logic. Node has no shader compilation timeouts, unlike the browser.

*/
async Execute(device, encoder, useBlockingAPIs = false)
{
    // Always make sure we have our required imported resources
    if (!await this.ValidateImports())
        return false;

    // If we are waiting on promises it means we've already done these steps and are waiting for the promises to be done
    if (!this.waitingOnPromises)
    {
        await this.SetVarsBefore();
        await this.Init(device, encoder, useBlockingAPIs);
    }

    // If we are waiting on promises, remember that and exit out
    if (this.loadingPromises.size > 0)
    {
        this.waitingOnPromises = true;
        return true;
    }
    this.waitingOnPromises = false;

    // If we got here, all async work is done, so fill the encoder and do the end of frame set variable logic
    await this.FillEncoder(device, encoder);
    await this.SetVarsAfter();

    return true;
}

};

var progressive_image = new class_progressive_image;

export default progressive_image;
