// Unnamed technique, shader DrawDensity
/*$(ShaderResources)*/

/*$(_compute:main)*/(uint3 DTid : SV_DispatchThreadID)
{
	uint2 px = DTid.xy;

	if (!/*$(Variable:ShowDensityMap)*/)
	{
		color[px] = float4(0.0f, 0.0f, 0.0f, 1.0f);
		return;
	}

	float2 uv = (float2(px) + 0.5f) / float2(/*$(Variable:RenderSize)*/);
	uv *= /*$(Variable:Scale)*/;

	uint2 densitySize;
	density.GetDimensions(densitySize.x, densitySize.y);
	uint2 densityPx = uint2(uv * float2(densitySize)) % densitySize;

	float shade = density[densityPx];
	shade = lerp(shade, 1.0f, /*$(Variable:DensityMapTransparency)*/);

	float3 c = shade.xxx;

	color[px] = float4(c, 1.0f);
}

/*
Shader Resources:
	Texture color (as UAV)
	Texture density (as SRV)
*/
