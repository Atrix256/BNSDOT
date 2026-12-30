float2 PixelToWorldPos(int2 px)
{
    // calculate UV. Then scale and offset it.
    float2 ret = (float2(px) + 0.5f) / float2(/*$(Variable:RenderSize)*/);
    ret *= /*$(Variable:Scale)*/;
    ret += /*$(Variable:Offset)*/;
    return ret;
}

int2 WorldPosToPixel(float2 worldPos)
{
    worldPos -= /*$(Variable:Offset)*/;
    worldPos /= /*$(Variable:Scale)*/;
    return int2(worldPos * float2(/*$(Variable:RenderSize)*/));
}

int GetWorldPosFalloffLevel(float2 worldPos)
{
    float2 mouseWorldPos = PixelToWorldPos(int2(/*$(Variable:MouseState)*/.xy));

    float distToMouse = length(mouseWorldPos - worldPos);
    float distToMousePercent = distToMouse / /*$(Variable:FalloffRadius)*/;
    distToMousePercent = pow(distToMousePercent, /*$(Variable:FalloffPower)*/);

    int falloffLevel = int(distToMousePercent * float(/*$(Variable:FalloffLevels)*/));
    falloffLevel = clamp(falloffLevel, 0, /*$(Variable:FalloffLevels)*/);

    return /*$(Variable:FalloffLevels)*/ - falloffLevel;
}
