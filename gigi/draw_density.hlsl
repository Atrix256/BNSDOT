// Unnamed technique, shader DrawDensity
/*$(ShaderResources)*/

/*$(Embed:shared.hlsli)*/

/*$(_compute:main)*/(uint3 DTid : SV_DispatchThreadID)
{
	uint2 px = DTid.xy;
	float2 pxWorldPos = PixelToWorldPos(DTid.xy);

	float3 c = float3(0.0f, 0.0f, 0.0f);

	if (/*$(Variable:ShowDensityMap)*/)
	{
		uint2 densitySize;
		/*$(Image2D:blobnoise.png:RGBA8_UNorm:float4:false:false)*/.GetDimensions(densitySize.x, densitySize.y);
		int2 densityPx = int2(pxWorldPos * float2(densitySize)) % densitySize;

		float shade = /*$(Image2D:blobnoise.png:RGBA8_UNorm:float4:false:false)*/[densityPx].x;
		shade = lerp(shade, 1.0f, /*$(Variable:DensityMapTransparency)*/);

		c = shade.xxx;
	}

	if (/*$(Variable:ShowFalloff)*/)
	{
		int falloffLevel = GetWorldPosFalloffLevel(pxWorldPos);
		c.r = float(falloffLevel) / /*$(Variable:FalloffLevels)*/;
	}

	color[px] = float4(c, 1.0f);
}

/*
Shader Resources:
	Texture color (as UAV)
*/
