-- Give every figure without a description its caption as alternative text (for screen readers).
function Image(img)
  if not img.attributes["fig-alt"] and #img.caption > 0 then
    img.attributes["fig-alt"] = pandoc.utils.stringify(img.caption)
  end
  return img
end
