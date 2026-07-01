#version 120

// bump.frag

// ラスタライザから受け取る接空間の光線ベクトルの補間値
varying vec3 tlight;

// ラスタライザから受け取る接空間の視線ベクトルの補間値
varying vec3 tview;

// テクスチャのサンプラ
uniform sampler2D texture;

void main ()
{
  // 法線マップから接空間の法線ベクトルを得る
  vec4 color = texture2DProj(texture, gl_TexCoord[0]);
  vec3 fnormal = color.rgb * 2.0 - 1.0;

  // 接空間における光線ベクトル
  vec3 flight = normalize(tlight);

  // 接空間における中間ベクトル
  vec3 fhalfway = normalize(tlight + tview);

  // 拡散反射率
  float diffuse = max(dot(fnormal, flight), 0.0);

  // 鏡面反射率
  float specular = pow(max(dot(fnormal, fhalfway), 0.0), gl_FrontMaterial.shininess);

  // フラグメントの色
  gl_FragColor = gl_FrontLightProduct[0].ambient
               + gl_FrontLightProduct[0].diffuse * diffuse
               + gl_FrontLightProduct[0].specular * specular;
}
