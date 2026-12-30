// Unnamed technique, shader DrawBoard
/*$(ShaderResources)*/

/*$(Embed:shared.hlsli)*/

/*$(_compute:main)*/(uint3 DTid : SV_DispatchThreadID)
{
	uint threadId = DTid.x;

	uint numPoints;
	uint stride;
	points.GetDimensions(numPoints, stride);

	uint pointsPerThread = numPoints / /*$(Variable:DrawPointsDispatch)*/.x;
	uint firstIndex = pointsPerThread * threadId;

	int numTilesSide = ceil(/*$(Variable:Scale)*/);

	uint itemsPerFalloffLevel = numPoints / /*$(Variable:FalloffLevels)*/;

	for (uint i = 0; i < pointsPerThread; ++i)
	{
		uint pointIndex = firstIndex+i;
		float2 p = points[pointIndex];
		p.y = 1.0f - p.y;

		// starting at -1, and <= because of the offset in [-1, 1]
		for (int iy = -1; iy <= numTilesSide; ++iy)
		{
			for (int ix = -1; ix <= numTilesSide; ++ix)
			{
				float2 worldPos = p + float2(ix, iy);

				int falloffLevel = GetWorldPosFalloffLevel(worldPos);

				if (pointIndex >= (falloffLevel+1) * itemsPerFalloffLevel)
					continue;

				int2 px = WorldPosToPixel(worldPos);

				if (all(px >= 0) && all(px < /*$(Variable:RenderSize)*/))
					color[px] = float4(0.0f, 1.0f, 0.0f, 1.0f);
			}
		}
	}
}

/*
Shader Resources:
	Texture color (as UAV)
	Buffer points (as SRV)
*/
