# glsl6 - 第６回 異方性反射 サンプルプログラム

## 1. 概要

このプログラムは、OpenGL と GLSL (OpenGL Shading Language) を用いて「異方性反射 (Anisotropic Reflection)」を実装するための、学生向けのサンプルプログラムです。本プログラムは、以下のブログ記事の解説に沿って作成したものです。

- [第６回 異方性反射](https://tokoik.github.io/blog/glsl%20%E5%85%A5%E9%96%80/2005/10/19/glsl.html)

このプログラムは、接線ベクトル（Tangent Vector）の情報を用いて、ハイライト（鏡面反射光成分のローブ）を接線方向に引き延ばす「似非」異方性反射を実装したものです。筋状の高さマップ画像 (`hairbump.raw`) を組み合わせることで、ヘアーライン仕上げされた金属表面や人の髪に現れる「天使の輪」のような質感を表現します。

## 2. ビルド方法

このプログラムは [CMake](https://cmake.org/) を用いてビルド環境を整備します。各OSとも、ソースコードが置かれているディレクトリにターミナル（またはコマンドプロンプト）で移動してから、以下の手順を実行してください。なお、プログラムをビルドするためのバイナリディレクトリは、バージョン管理ファイル（.gitignore）の設定に合わせて **build** という名前にします。

### 2.1 Windows (Visual Studio 2022 の場合)

1. コマンドプロンプトまたは PowerShell を開き、このプロジェクトのディレクトリに移動します。
2. 以下のコマンドを実行してビルドディレクトリを作成し、CMake で構成を行います。

   ```bat
   mkdir build
   cd build
   cmake .. -G "Visual Studio 17 2022"
   ```

3. 生成された build フォルダ内の glsl6.sln を Visual Studio で開きます。
4. ソリューションエクスプローラーで **glsl6** プロジェクトを右クリックし、「スタートアップ プロジェクトに設定」を選択します。
5. 「ローカル Windows デバッガー」をクリックするか、F5 キーを押してビルドおよび実行します。

### 2.2 macOS (Xcode の場合)

1. ターミナルを開き、このプロジェクトのディレクトリに移動します。
2. 以下のコマンドを実行してビルドディレクトリを作成し、Xcode 用のプロジェクトを生成します。

   ```sh
   mkdir build
   cd build
   cmake .. -G Xcode
   ```

3. 生成された build/glsl6.xcodeproj を Xcode で開きます。
4. 左上のスキーム選択（再生ボタンの横）が **glsl6** になっていることを確認します。
5. 「Run」ボタン（再生ボタン）をクリックするか、Command + R を押してビルドおよび実行します。

### 2.3 Ubuntu Linux

1. ターミナルを開き、このプロジェクトのディレクトリに移動します。
2. 必要なパッケージ（freeglut3-dev など）がインストールされていることを確認し、以下のコマンドでビルドします。

   ```sh
   mkdir build
   cd build
   cmake ..
   make
   ```

## 3. 使い方

### 3.1 プログラムの起動方法

各OSとも、ビルド後に生成されるバイナリディレクトリ (build) やそのサブフォルダから起動します。（※ CMake の設定により、Windows や Xcode では Debug などのフォルダ下に実行ファイルが置かれることがあります）

- **Windows**

  Visual Studio 上で「ローカル Windows デバッガー」をクリックして実行するか、またはコマンドプロンプトから以下のコマンドで起動します。

  ```cmd
  cd build\Debug
  glsl6.exe
  ```

- **macOS**

  Xcode 上で左上の「Run（再生ボタン）」をクリックするのが楽です。これにより glsl6.app アプリケーションバンドルとして自動的に実行されます。アプリケーションバンドルを直接起動するなら、Finder から build/Debug/glsl6.app をダブルクリックするか、ターミナルから open build/Debug/glsl6.app を実行します (この場合はエラーメッセージ等が表示されません)。

- **Ubuntu Linux**

  ターミナルから以下のコマンドで実行ファイル（バイナリ）を直接起動します。

  ```sh
  cd build
  ./glsl6
  ```

### 3.2 操作方法

- **マウスの左ボタンでドラッグ**

  画面内のオブジェクト（球）を３次元的に回転させることができます。

- **キーボードの q, Q または ESC キー**

  プログラムを終了します。

## 4. 解説

このプログラムは、接空間における視線ベクトルと光線ベクトルの中間ベクトルを用いて、輝き係数（shininess）を方向によって変化させることで、異方性反射を表現しています。

### 4.1 アプリケーション側の処理 (main.cpp, sphere.cpp)

1. **シェーダプログラムの読み込みと変数の取得 (`init()` 関数)**
   - anisotropic.vert（バーテックスシェーダ）と anisotropic.frag（フラグメントシェーダ）を読み込み・コンパイル・リンクします。
   - `glGetAttribLocation(gl2Program, "tangent")` により、頂点の接線ベクトルを渡すための attribute 変数の場所を取得します。
   - `glGetUniformLocation(gl2Program, "color")` で、法線マップのサンプラを渡す uniform 変数の場所を取得します。

2. **法線マップの生成 (`init()` 関数)**
   - 筋状の高さマップ画像 `hairbump.raw` を読み込み、`makeNormalMap()` 関数により法線マップ（接空間における法線ベクトルを RGB にエンコードしたテクスチャ）を生成して GPU に転送します。

3. **接線ベクトルの供給 (sphere.cpp)**
   - 球面を描画する際、各頂点の接線ベクトル（経度方向のベクトル）を計算し、`glVertexAttrib3dv(tangentLoc, tangent)` を介してバーテックスシェーダに attribute 変数として供給します。

### 4.2 バーテックスシェーダ (anisotropic.vert)

バーテックスシェーダでは、頂点位置および法線・接線情報から、接空間の基底（接線 $\mathbf{t}$、従法線 $\mathbf{b}$、法線 $\mathbf{n}$）を求め、視線ベクトルおよび光線ベクトルを接空間に変換してフラグメントシェーダに渡します。

1. 視点座標系の法線ベクトル `n`、接線ベクトル `t`、およびその外積による従法線ベクトル `b = cross(n, t)` を求めます。
2. 視点座標系における光源へのベクトル `light` および視点へのベクトル `view` を求め、それらと `t`、`b`、`n` との内積により、接空間のベクトル `tlight`、`tview` を計算します。

   ```glsl
   // 接空間における光線ベクトル
   tlight.x = dot(t, light);
   tlight.y = dot(b, light);
   tlight.z = dot(n, light);
   ```

### 4.3 フラグメントシェーダ (anisotropic.frag)

フラグメントシェーダでは、接空間における法線ベクトルと光線・視線ベクトルを用いて、異方性を持つ鏡面反射光を計算します。

1. **法線マップのサンプリング**
   - `texture2DProj(color, gl_TexCoord[0])` から得られた色 `fcolor` の RGB 値を `fcolor.rgb * 2.0 - 1.0` により接空間の法線ベクトル `normal` に復元します。

2. **異方性反射の計算**
   - 補間値 `tlight`、`tview` を正規化した接空間の光線ベクトル `light` と視線ベクトル `view` から、中間ベクトル `halfway = normalize(light + view)` を求めます。
   - 中間ベクトルと従法線ベクトル $(0, 1, 0)$ との内積である `halfway.y` の2乗を輝き係数 `gl_FrontMaterial.shininess` に乗じることで、ハイライトを接線方向に引き延ばします。

   ```glsl
   // 鏡面反射率
   float specular = pow(max(dot(normal, halfway), 0.0),
     halfway.y * halfway.y * gl_FrontMaterial.shininess);
   ```

   なお、`glMaterialf()` では `GL_SHININESS` に 128 を超える値を指定できないので、より細いハイライトが必要な場合は、上の `gl_FrontMaterial.shininess` を直接大きな定数（例えば `1000.0`）に置き換えるか、別に uniform 変数を用意してください。
