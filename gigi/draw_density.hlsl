// Unnamed technique, shader DrawDensity
/*$(ShaderResources)*/

/*$(Embed:shared.hlsli)*/

/*$(_compute:main)*/(uint3 DTid : SV_DispatchThreadID)
{
	uint2 px = DTid.xy;

	float3 c = float3(0.0f, 0.0f, 0.0f);

	if (/*$(Variable:ShowDensityMap)*/)
	{
		float2 uv = (float2(px) + 0.5f) / float2(/*$(Variable:RenderSize)*/);
		uv *= /*$(Variable:Scale)*/;
		uv += /*$(Variable:Offset)*/;

		uint2 densitySize;
		density.GetDimensions(densitySize.x, densitySize.y);
		int2 densityPx = int2(uv * float2(densitySize)) % densitySize;

		float shade = density[densityPx];
		shade = lerp(shade, 1.0f, /*$(Variable:DensityMapTransparency)*/);

		float3 c = shade.xxx;
	}

	if (/*$(Variable:ShowFalloff)*/)
	{
		float distToMouse = length((float2(/*$(Variable:MouseState)*/.xy) - float2(px)) / float2(/*$(Variable:RenderSize)*/));
		float distToMousePercent = distToMouse / /*$(Variable:FalloffRadius)*/;
		distToMousePercent *= /*$(Variable:Scale)*/;
		distToMousePercent = pow(distToMousePercent, /*$(Variable:FalloffPower)*/);
		if (distToMousePercent < 1.0f)
		{
			float distToMousePercentQuantized = floor(distToMousePercent * float(/*$(Variable:FalloffLevels)*/-1)) / float(/*$(Variable:FalloffLevels)*/-1);

			c.r = 1.0f - distToMousePercentQuantized;
		}
	}

	color[px] = float4(c, 1.0f);
}

/*
Shader Resources:
	Texture color (as UAV)
	Texture density (as SRV)
*/
