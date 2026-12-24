extends Node3D
## La ciudad sin fin: calle de 4 carriles, veredas, edificios, cruces, autos y rampas.
## El skater avanza hacia -Z.

const CarBuilder = preload("res://scripts/car_builder.gd")

const CHUNK := 30.0
const AHEAD := 330.0
const BEHIND := 40.0
const LANES := [-5.25, -1.75, 1.75, 5.25]
const ROAD_HALF := 7.5
const WALK := 5.0          # ancho de vereda
const CURB := 0.16

var player: Node3D
var obstacles: Array = []   # {node, kind, min:Vector3, max:Vector3, speed:float, h:float, len:float}
var chunks: Dictionary = {} # índice -> Node3D
var next_index := 0
var rng := RandomNumberGenerator.new()
var mats := {}
var facade_mats: Array = []
var store_mats: Array = []
var difficulty := 0.0

func _ready() -> void:
	rng.randomize()
	_make_materials()

# ---------------------------------------------------------------- materiales
func _load_tex(path: String) -> Texture2D:
	if ResourceLoader.exists(path):
		return load(path)
	return null

func _mat(color: Color, rough := 0.9, metal := 0.0) -> StandardMaterial3D:
	var m := StandardMaterial3D.new()
	m.albedo_color = color
	m.roughness = rough
	m.metallic = metal
	return m

func _tri_mat(tex: Texture2D, meters: float, tint := Color.WHITE) -> StandardMaterial3D:
	var m := StandardMaterial3D.new()
	m.albedo_texture = tex
	m.albedo_color = tint
	m.uv1_triplanar = true
	m.uv1_world_triplanar = true
	m.uv1_scale = Vector3.ONE / meters
	m.roughness = 0.85
	m.texture_filter = BaseMaterial3D.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS_ANISOTROPIC
	return m

func _make_materials() -> void:
	var asphalt := _load_tex("res://tex/asphalt.jpg")
	if asphalt == null: asphalt = _proc_noise(Color(0.20, 0.20, 0.21), 0.06)
	mats.road = _tri_mat(asphalt, 6.0)
	var walk := _load_tex("res://tex/sidewalk.jpg")
	if walk == null: walk = _proc_tiles(Color(0.62, 0.61, 0.58))
	mats.walk = _tri_mat(walk, 3.0)
	var roof := _load_tex("res://tex/roof.jpg")
	if roof == null: roof = _proc_noise(Color(0.35, 0.34, 0.33), 0.08)
	mats.roof = _tri_mat(roof, 8.0)
	mats.line_white = _mat(Color(0.95, 0.95, 0.92), 0.6)
	mats.line_yellow = _mat(Color(0.98, 0.78, 0.15), 0.6)
	mats.metal_dark = _mat(Color(0.10, 0.11, 0.12), 0.4, 0.6)
	mats.metal_green = _mat(Color(0.12, 0.25, 0.18), 0.5, 0.4)
	mats.wood = _mat(Color(0.55, 0.40, 0.25), 0.8)
	mats.ramp_top = _mat(Color(0.45, 0.33, 0.20), 0.7)
	mats.cone = _mat(Color(1.0, 0.42, 0.05), 0.5)
	mats.barrier = _mat(Color(0.95, 0.45, 0.08), 0.6)
	mats.white = _mat(Color(0.92, 0.92, 0.9), 0.6)
	mats.tank = _mat(Color(0.42, 0.30, 0.20), 0.9)
	mats.trash = _mat(Color(0.05, 0.05, 0.06), 0.3)
	var lamp := _mat(Color(1.0, 0.92, 0.7))
	lamp.emission_enabled = true
	lamp.emission = Color(1.0, 0.85, 0.6)
	lamp.emission_energy_multiplier = 2.0
	mats.lamp = lamp
	for f in ["facade_brick", "facade_brown", "facade_office", "facade_stone", "facade_brick2"]:
		var t := _load_tex("res://tex/%s.jpg" % f)
		if t: facade_mats.append(_tri_mat(t, 14.0))
	if facade_mats.is_empty():
		for c in [Color(0.55, 0.25, 0.18), Color(0.42, 0.30, 0.24), Color(0.62, 0.58, 0.52), Color(0.35, 0.38, 0.42)]:
			facade_mats.append(_tri_mat(_proc_facade(c), 12.0))
	for f in ["store1", "store2", "store3"]:
		var t := _load_tex("res://tex/%s.jpg" % f)
		if t:
			var m := StandardMaterial3D.new()
			m.albedo_texture = t
			m.roughness = 0.6
			store_mats.append(m)

func _proc_noise(base: Color, amount: float) -> Texture2D:
	var img := Image.create(256, 256, false, Image.FORMAT_RGB8)
	var n := FastNoiseLite.new()
	n.frequency = 0.08
	for y in 256:
		for x in 256:
			var v := n.get_noise_2d(x, y) * amount + (rng.randf() - 0.5) * amount
			img.set_pixel(x, y, base.lightened(v) if v > 0 else base.darkened(-v))
	img.generate_mipmaps()
	return ImageTexture.create_from_image(img)

func _proc_tiles(base: Color) -> Texture2D:
	var img := Image.create(256, 256, false, Image.FORMAT_RGB8)
	for y in 256:
		for x in 256:
			var c := base.darkened(rng.randf() * 0.06)
			if x % 128 < 3 or y % 128 < 3: c = base.darkened(0.35)
			img.set_pixel(x, y, c)
	img.generate_mipmaps()
	return ImageTexture.create_from_image(img)

func _proc_facade(base: Color) -> Texture2D:
	var s := 256
	var img := Image.create(s, s, false, Image.FORMAT_RGB8)
	for y in s:
		for x in s:
			var c := base.darkened(rng.randf() * 0.08)
			var wx := x % 64
			var wy := y % 64
			if wx > 16 and wx < 48 and wy > 10 and wy < 52:
				c = Color(0.16, 0.18, 0.22).lerp(Color(0.5, 0.55, 0.62), float(wy - 10) / 60.0)
				if wx == 32 or wy == 31: c = Color(0.85, 0.83, 0.78)
			elif wx > 13 and wx < 51 and wy >= 52 and wy < 56:
				c = Color(0.85, 0.83, 0.78)
			img.set_pixel(x, y, c)
	img.generate_mipmaps()
	return ImageTexture.create_from_image(img)

# ---------------------------------------------------------------- utilidades de mallas
func _box(parent: Node3D, size: Vector3, pos: Vector3, mat: Material, shadow := true) -> MeshInstance3D:
	var mi := MeshInstance3D.new()
	var bm := BoxMesh.new()
	bm.size = size
	mi.mesh = bm
	mi.material_override = mat
	mi.position = pos
	if not shadow:
		mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	parent.add_child(mi)
	return mi

## Cartel/vidriera plano mirando hacia la calle (s = lado del edificio).
func _plane_face(parent: Node3D, size: Vector2, pos: Vector3, s: int, mat: Material) -> MeshInstance3D:
	var mi := MeshInstance3D.new()
	var qm := QuadMesh.new()
	qm.size = size
	mi.mesh = qm
	mi.material_override = mat
	mi.position = pos
	# QuadMesh mira hacia +Z; lo giramos para que mire hacia el centro de la calle
	mi.rotation.y = -PI * 0.5 if s > 0 else PI * 0.5
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	parent.add_child(mi)
	return mi

func _cyl(parent: Node3D, r: float, h: float, pos: Vector3, mat: Material, seg := 12) -> MeshInstance3D:
	var mi := MeshInstance3D.new()
	var cm := CylinderMesh.new()
	cm.top_radius = r
	cm.bottom_radius = r
	cm.height = h
	cm.radial_segments = seg
	mi.mesh = cm
	mi.material_override = mat
	mi.position = pos
	parent.add_child(mi)
	return mi

# ---------------------------------------------------------------- generación
func build_initial() -> void:
	next_index = -1
	for i in int((AHEAD + BEHIND) / CHUNK) + 1:
		_spawn_chunk()

func reset() -> void:
	for c in chunks.values():
		c.queue_free()
	chunks.clear()
	for o in obstacles:
		if is_instance_valid(o.node): o.node.queue_free()
	obstacles.clear()
	difficulty = 0.0
	build_initial()

func _process(delta: float) -> void:
	if player == null: return
	var pz: float = player.position.z
	# generar adelante
	while -next_index * CHUNK > pz - AHEAD:
		_spawn_chunk()
	# borrar atrás
	for k in chunks.keys():
		if -k * CHUNK - CHUNK > pz + BEHIND:
			chunks[k].queue_free()
			chunks.erase(k)
	# mover autos
	var keep: Array = []
	for o in obstacles:
		if not is_instance_valid(o.node): continue
		if o.speed != 0.0 and player.running:
			var dz: float = -o.speed * delta
			o.node.position.z += dz
			o.min.z += dz
			o.max.z += dz
		if o.min.z > pz + BEHIND:
			o.node.queue_free()
		else:
			keep.append(o)
	obstacles = keep

func _spawn_chunk() -> void:
	next_index += 1
	var i := next_index
	var z0 := -i * CHUNK          # borde más cercano
	var root := Node3D.new()
	root.position = Vector3(0, 0, z0 - CHUNK * 0.5)
	add_child(root)
	chunks[i] = root
	var cross := i > 3 and i % 5 == 0
	# calle
	_box(root, Vector3(ROAD_HALF * 2, 0.2, CHUNK), Vector3(0, -0.1, 0), mats.road, false)
	# veredas
	for s in [-1, 1]:
		var wx: float = s * (ROAD_HALF + WALK * 0.5)
		if cross:
			_box(root, Vector3(WALK, 0.2, CHUNK), Vector3(wx, -0.1, 0), mats.road, false)
		else:
			_box(root, Vector3(WALK, CURB + 0.2, CHUNK), Vector3(wx, CURB * 0.5 - 0.1, 0), mats.walk, false)
	# líneas: doble amarilla al centro, blancas discontinuas
	if not cross:
		for x in [-0.12, 0.12]:
			_box(root, Vector3(0.12, 0.02, CHUNK), Vector3(x, 0.005, 0), mats.line_yellow, false)
		for x in [-3.5, 3.5]:
			for k in 3:
				_box(root, Vector3(0.14, 0.02, 3.0), Vector3(x, 0.005, -CHUNK * 0.5 + 5 + k * 10), mats.line_white, false)
	else:
		# senda peatonal (cebra) a ambos lados del cruce
		for zc in [-CHUNK * 0.5 + 2.5, CHUNK * 0.5 - 2.5]:
			for k in 12:
				_box(root, Vector3(0.7, 0.02, 3.2), Vector3(-ROAD_HALF + 0.8 + k * 1.25, 0.005, zc), mats.line_white, false)
		# semáforos
		for s in [-1, 1]:
			_traffic_light(root, Vector3(s * (ROAD_HALF + 0.6), 0, CHUNK * 0.5 - 1.0), s)
	# edificios y detalles
	for s in [-1, 1]:
		if cross:
			_buildings_cross_street(root, s)
		else:
			_buildings_side(root, s)
			_street_props(root, s)
	# tráfico, rampas, obstáculos
	if i > 1:
		_spawn_traffic(z0)
	difficulty = min(1.0, i / 120.0)

func _buildings_side(root: Node3D, s: int) -> void:
	var z := -CHUNK * 0.5
	while z < CHUNK * 0.5 - 0.1:
		var w: float = min(rng.randf_range(7.0, 15.0), CHUNK * 0.5 - z)
		var h := rng.randf_range(16.0, 62.0)
		if rng.randf() < 0.12: h = rng.randf_range(70.0, 120.0)
		var d := 18.0
		var x0: float = s * (ROAD_HALF + WALK)
		var cx: float = x0 + s * d * 0.5
		var cz := z + w * 0.5
		var fm: Material = facade_mats[rng.randi() % facade_mats.size()]
		var b := _box(root, Vector3(d, h, w - 0.15), Vector3(cx, h * 0.5, cz), fm)
		# planta baja: locales
		var store_h := 4.2
		if store_mats.size() > 0:
			var sm: StandardMaterial3D = store_mats[rng.randi() % store_mats.size()].duplicate()
			# la tira tiene 3 locales en ~12 m: se repite según el ancho del edificio
			var reps: float = max(1.0, round((w - 0.4) / 11.0))
			sm.uv1_scale = Vector3(reps, 1, 1)
			sm.uv1_offset = Vector3(rng.randf(), 0, 0)
			var face := _plane_face(root, Vector2(w - 0.4, store_h), Vector3(x0 - s * 0.03, store_h * 0.5, cz), s, sm)
		else:
			_box(root, Vector3(0.25, store_h, w - 0.4), Vector3(x0 + s * 0.05, store_h * 0.5, cz), _mat(Color(0.08, 0.09, 0.1), 0.2, 0.3), false)
		# marquesina
		var awn := _mat(Color.from_hsv(rng.randf(), 0.6, 0.55), 0.8)
		var a := _box(root, Vector3(1.3, 0.12, w * 0.6), Vector3(x0 - s * 0.6, store_h + 0.1, cz), awn)
		a.rotation.z = s * 0.25
		# cornisa
		_box(root, Vector3(0.6, 0.5, w - 0.15), Vector3(x0 - s * 0.25, h - 0.3, cz), mats.white)
		# techo
		_box(root, Vector3(d - 0.6, 0.05, w - 0.6), Vector3(cx, h + 0.02, cz), mats.roof, false)
		if rng.randf() < 0.45:
			_water_tank(root, Vector3(cx + rng.randf_range(-4, 4), h, cz))
		z += w

func _buildings_cross_street(root: Node3D, s: int) -> void:
	# en los cruces se ven las esquinas de la calle transversal
	for side in [-1, 1]:
		var zc: float = side * (CHUNK * 0.5 - 4.0)
		var h := rng.randf_range(20.0, 55.0)
		var x0: float = s * (ROAD_HALF + WALK)
		_box(root, Vector3(18, h, 8), Vector3(x0 + s * 9, h * 0.5, zc), facade_mats[rng.randi() % facade_mats.size()])

func _street_props(root: Node3D, s: int) -> void:
	var x: float = s * (ROAD_HALF + 0.5)
	# faroles
	for k in 2:
		var z := -CHUNK * 0.5 + 7 + k * 15
		_cyl(root, 0.08, 7.0, Vector3(x, 3.5, z), mats.metal_dark, 8)
		var arm := _box(root, Vector3(1.6, 0.08, 0.08), Vector3(x - s * 0.8, 6.9, z), mats.metal_dark)
		var l := _box(root, Vector3(0.6, 0.12, 0.3), Vector3(x - s * 1.5, 6.82, z), mats.lamp, false)
	# hidrante y bolsas de basura
	if rng.randf() < 0.5:
		_cyl(root, 0.15, 0.7, Vector3(x + s * 0.2, 0.35 + CURB, rng.randf_range(-12, 12)), _mat(Color(0.75, 0.12, 0.1), 0.5), 8)
	if rng.randf() < 0.5:
		var zt := rng.randf_range(-12, 12)
		for k in 3:
			var bag := MeshInstance3D.new()
			var sp := SphereMesh.new()
			sp.radius = 0.35
			sp.height = 0.6
			bag.mesh = sp
			bag.material_override = mats.trash
			bag.position = Vector3(x + s * rng.randf_range(0.3, 1.2), CURB + 0.28, zt + k * 0.6)
			root.add_child(bag)
	# árbol de vereda
	if rng.randf() < 0.4:
		var zt2 := rng.randf_range(-13, 13)
		_cyl(root, 0.12, 3.0, Vector3(x + s * 1.2, CURB + 1.5, zt2), _mat(Color(0.25, 0.18, 0.12)), 6)
		var leaves := MeshInstance3D.new()
		var sp2 := SphereMesh.new()
		sp2.radius = 1.6
		sp2.height = 2.6
		leaves.mesh = sp2
		leaves.material_override = _mat(Color(0.22, 0.36, 0.16), 0.9)
		leaves.position = Vector3(x + s * 1.2, CURB + 4.0, zt2)
		root.add_child(leaves)

func _water_tank(root: Node3D, p: Vector3) -> void:
	for k in 4:
		var a := k * PI * 0.5 + PI * 0.25
		_cyl(root, 0.06, 2.5, p + Vector3(cos(a) * 1.1, 1.25, sin(a) * 1.1), mats.metal_dark, 6)
	_cyl(root, 1.4, 3.2, p + Vector3(0, 4.1, 0), mats.tank, 14)
	var top := MeshInstance3D.new()
	var cone := CylinderMesh.new()
	cone.top_radius = 0.05
	cone.bottom_radius = 1.5
	cone.height = 1.0
	top.mesh = cone
	top.material_override = mats.metal_dark
	top.position = p + Vector3(0, 6.2, 0)
	root.add_child(top)

func _traffic_light(root: Node3D, p: Vector3, s: int) -> void:
	_cyl(root, 0.1, 5.5, p + Vector3(0, 2.75, 0), mats.metal_dark, 8)
	_box(root, Vector3(4.0, 0.12, 0.12), p + Vector3(-s * 2.0, 5.4, 0), mats.metal_dark)
	_box(root, Vector3(0.4, 1.1, 0.35), p + Vector3(-s * 3.6, 4.9, 0), _mat(Color(0.85, 0.7, 0.1), 0.5))
	var g := _mat(Color(0.2, 1.0, 0.4))
	g.emission_enabled = true
	g.emission = Color(0.2, 1.0, 0.4)
	g.emission_energy_multiplier = 3.0
	_box(root, Vector3(0.2, 0.2, 0.05), p + Vector3(-s * 3.6, 4.6, 0.19), g, false)

# ---------------------------------------------------------------- tráfico y obstáculos
func _spawn_traffic(z0: float) -> void:
	var n := 1 + int(rng.randf() < 0.55 + difficulty * 0.35) + int(rng.randf() < difficulty * 0.4)
	var used := {}
	for k in n:
		var lane := rng.randi() % 4
		if used.has(lane): continue
		used[lane] = true
		var z := z0 - rng.randf_range(2.0, CHUNK - 8.0)
		var r := rng.randf()
		if r < 0.12 + difficulty * 0.05:
			_add_ramp(LANES[lane], z)
		elif r < 0.20:
			_add_barrier(LANES[lane], z)
		elif r < 0.28:
			_add_bus(LANES[lane], z)
		else:
			_add_car(LANES[lane], z)
	# nunca bloquear los 4 carriles: siempre queda al menos uno libre (n <= 3)

func _register(node: Node3D, kind: String, half: Vector3, speed := 0.0, extra := {}) -> Dictionary:
	var o := {"node": node, "kind": kind, "min": node.position - Vector3(half.x, 0, half.z), "max": node.position + Vector3(half.x, half.y * 2.0, half.z), "speed": speed}
	o.merge(extra)
	obstacles.append(o)
	return o

func _add_car(x: float, z: float) -> void:
	var taxi := rng.randf() < 0.4
	var car: Node3D = CarBuilder.build(taxi, rng)
	car.position = Vector3(x, 0, z)
	add_child(car)
	var spd := rng.randf_range(7.0, 12.0)
	_register(car, "car", Vector3(1.0, 0.75, 2.25), spd)

func _add_bus(x: float, z: float) -> void:
	var bus: Node3D = CarBuilder.build_bus(rng)
	bus.position = Vector3(x, 0, z)
	add_child(bus)
	_register(bus, "car", Vector3(1.3, 1.6, 6.0), rng.randf_range(6.0, 9.0))

func _add_barrier(x: float, z: float) -> void:
	var b := Node3D.new()
	b.position = Vector3(x, 0, z)
	add_child(b)
	_box(b, Vector3(2.6, 0.35, 0.25), Vector3(0, 0.85, 0), mats.barrier)
	_box(b, Vector3(2.6, 0.12, 0.2), Vector3(0, 0.5, 0), mats.white)
	for xx in [-1.1, 1.1]:
		_box(b, Vector3(0.1, 1.0, 0.6), Vector3(xx, 0.5, 0), mats.white)
	for xx in [-1.6, 1.6]:
		var c := MeshInstance3D.new()
		var cm := CylinderMesh.new()
		cm.top_radius = 0.04
		cm.bottom_radius = 0.2
		cm.height = 0.7
		c.mesh = cm
		c.material_override = mats.cone
		c.position = Vector3(xx * 0.5, 0.35, 1.2)
		b.add_child(c)
	_register(b, "block", Vector3(1.3, 0.55, 0.3))

func _add_ramp(x: float, z: float) -> void:
	var L := 4.5
	var H := rng.randf_range(1.1, 1.6)
	var ramp := Node3D.new()
	ramp.position = Vector3(x, 0, z)
	add_child(ramp)
	# cuña de madera: la cara inclinada sube hacia -Z
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var w := 1.6
	var p := [Vector3(-w, 0, L * 0.5), Vector3(w, 0, L * 0.5), Vector3(w, H, -L * 0.5), Vector3(-w, H, -L * 0.5), Vector3(-w, 0, -L * 0.5), Vector3(w, 0, -L * 0.5)]
	var faces := [[0, 1, 2], [0, 2, 3], [4, 3, 2], [4, 2, 5], [0, 3, 4], [1, 5, 2]]
	for f in faces:
		for idx in f:
			st.set_uv(Vector2(p[idx].x, p[idx].z))
			st.add_vertex(p[idx])
	st.generate_normals()
	var mi := MeshInstance3D.new()
	mi.mesh = st.commit()
	mi.material_override = mats.ramp_top
	ramp.add_child(mi)
	# borde metálico
	_box(ramp, Vector3(w * 2, 0.06, 0.12), Vector3(0, H, -L * 0.5), mats.metal_dark)
	var o := _register(ramp, "ramp", Vector3(w, H * 0.5, L * 0.5), 0.0, {"h": H, "len": L})

## Altura del piso en (x, z) teniendo en cuenta rampas y techos de autos.
func ground_at(x: float, z: float, y_now: float) -> Dictionary:
	var best := {"y": 0.0, "kind": "road", "obj": null}
	if abs(x) > ROAD_HALF:
		best.y = CURB
		best.kind = "walk"
	for o in obstacles:
		if x < o.min.x or x > o.max.x or z < o.min.z or z > o.max.z: continue
		var top := 0.0
		if o.kind == "ramp":
			var t: float = clamp((o.max.z - z) / (o.max.z - o.min.z), 0.0, 1.0)
			top = o.h * t
		else:
			top = o.max.y
		# sólo se puede "pisar" si venimos desde arriba (o casi)
		if top <= y_now + 0.45 and top > best.y:
			best = {"y": top, "kind": o.kind, "obj": o}
	return best
