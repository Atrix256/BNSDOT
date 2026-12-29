// Unnamed technique, shader DrawBoard
/*$(ShaderResources)*/

/*$(_compute:main)*/(uint3 DTid : SV_DispatchThreadID)
{
	uint threadId = DTid.x;

	uint numItems;
	uint stride;
	points.GetDimensions(numItems, stride);

	uint itemsPerThread = numItems / /*$(Variable:DrawPointsDispatch)*/.x;
	uint firstIndex = itemsPerThread * threadId;

	uint numTilesSide = ceil(/*$(Variable:Scale)*/);

	for (uint i = 0; i < itemsPerThread; ++i)
	{
		float2 p = points[firstIndex+i];
		p.y = 1.0f - p.y;

		for (uint iy = 0; iy < numTilesSide; ++iy)
		{
			for (uint ix = 0; ix < numTilesSide; ++ix)
			{
				int2 px = int2((p + float2(ix, iy)) * float2(/*$(Variable:RenderSize)*/) / /*$(Variable:Scale)*/);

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
