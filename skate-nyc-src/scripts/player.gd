extends Node3D
## Control del skater: carriles, salto (ollie), trucos en el aire, rampas, techos de autos y caídas.

const Skater = preload("res://scripts/skater.gd")

signal crashed

var world: Node3D
var hud: CanvasLayer
var cam: Camera3D
var model: Node3D

var running := false
var dead := false
var speed := 16.0
const SPEED_START := 16.0
const SPEED_MAX := 36.0
var lane := 1
var target_x := -1.75
var vy := 0.0
var on_ground := true
var ground_kind := "road"
const G := 26.0
var air_time := 0.0
var trick := ""            # truco en curso
var trick_t := 0.0
var trick_dur := 0.0
var trick_done := false
var tricks_in_air: Array = []
var score := 0.0
var combo := 0
var distance := 0.0
var crouch_timer := 0.0
var push_timer := 0.0
var slowmo := 0.0
var crash_t := 0.0
var crash_vel := Vector3.ZERO
var crash_spin := Vector3.ZERO
var last_ramp_launch := false

# entrada táctil
var touch_start := Vector2.ZERO
var touch_time := 0.0
var touching := false

const TRICKS := {
	"kickflip": {"name": "KICKFLIP", "dur": 0.42, "pts": 300},
	"heelflip": {"name": "HEELFLIP", "dur": 0.42, "pts": 300},
	"shuvit": {"name": "360 SHOVE-IT", "dur": 0.45, "pts": 350},
	"varial": {"name": "VARIAL FLIP", "dur": 0.5, "pts": 450},
	"tre": {"name": "TRE FLIP", "dur": 0.55, "pts": 600},
	"grab": {"name": "INDY GRAB", "dur": 0.6, "pts": 400},
}

func _ready() -> void:
	model = Skater.new()
	add_child(model)
	model.rotation.y = PI
	reset()

func reset() -> void:
	position = Vector3(-1.75, 0, 0)
	rotation = Vector3.ZERO
	lane = 1
	target_x = -1.75
	speed = SPEED_START
	vy = 0
	on_ground = true
	dead = false
	running = false
	score = 0
	combo = 0
	distance = 0
	trick = ""
	tricks_in_air.clear()
	slowmo = 0
	Engine.time_scale = 1.0
	if model:
		model.rotation = Vector3(0, PI, 0)
		model.position = Vector3.ZERO
		model.board.rotation = Vector3.ZERO
		model.board.position = Vector3(0, 0.1, 0)

func start() -> void:
	running = true
	push_timer = 0.0

# ------------------------------------------------------------------ entrada
func _unhandled_input(e: InputEvent) -> void:
	if e is InputEventScreenTouch:
		if e.pressed:
			touching = true
			touch_start = e.position
			touch_time = Time.get_ticks_msec()
		elif touching:
			touching = false
			_gesture(e.position - touch_start, Time.get_ticks_msec() - touch_time)
	elif e is InputEventKey and e.pressed and not e.echo:
		match e.keycode:
			KEY_LEFT, KEY_A: _action("left")
			KEY_RIGHT, KEY_D: _action("right")
			KEY_UP, KEY_W, KEY_SPACE: _action("up")
			KEY_DOWN, KEY_S: _action("down")
			KEY_Q: _action("trick2")
			KEY_E: _action("trick3")

func _gesture(d: Vector2, ms: float) -> void:
	var vs := get_viewport().get_visible_rect().size
	var min_len := vs.x * 0.06
	if d.length() < min_len:
		_action("tap")
		return
	if abs(d.x) > abs(d.y):
		_action("right" if d.x > 0 else "left")
	else:
		_action("down" if d.y > 0 else "up")

func _action(a: String) -> void:
	if dead: return
	if not running:
		if hud: hud.on_start()
		start()
		return
	match a:
		"left":
			if on_ground or air_time < 0.25:
				lane = max(0, lane - 1)
			else:
				_do_trick("heelflip")
			target_x = world.LANES[lane]
		"right":
			if on_ground or air_time < 0.25:
				lane = min(3, lane + 1)
			else:
				_do_trick("kickflip")
			target_x = world.LANES[lane]
		"up":
			if on_ground: _ollie(9.6)
			else: _do_trick("varial")
		"down":
			if on_ground: crouch_timer = 0.5
			else: _do_trick("shuvit")
		"tap", "trick2":
			if not on_ground: _do_trick(["tre", "kickflip", "grab"][randi() % 3])
			elif a == "tap": _ollie(9.6)
		"trick3":
			if not on_ground: _do_trick("tre")

func _ollie(v: float) -> void:
	vy = v
	on_ground = false
	air_time = 0.0
	tricks_in_air.clear()
	model.board.rotation = Vector3.ZERO
	if hud: hud.sfx("pop")

func _do_trick(id: String) -> void:
	if trick != "" or on_ground: return
	# alcanza el tiempo en el aire?
	trick = id
	trick_t = 0.0
	trick_dur = TRICKS[id].dur
	trick_done = false
	model.feet_free = id != "grab"
	if id == "grab": model.feet_free = false

# ------------------------------------------------------------------ bucle
func _process(delta: float) -> void:
	# cámara lenta en los saltos grandes (los trucos se ven bien marcados)
	if slowmo > 0.0:
		slowmo -= delta / max(Engine.time_scale, 0.01)
		Engine.time_scale = lerp(Engine.time_scale, 0.55, 0.2)
	else:
		Engine.time_scale = lerp(Engine.time_scale, 1.0, 0.15)
	if dead:
		_crash_update(delta)
		model.animate(delta, 0)
		return
	if not running:
		model.crouch = 0.15
		model.animate(delta, 0)
		return
	speed = min(SPEED_MAX, speed + delta * 0.35)
	distance += speed * delta
	score += speed * delta * 0.5
	var old_z := position.z
	position.z -= speed * delta
	# lateral suave
	var dx: float = target_x - position.x
	position.x += dx * min(1.0, delta * 9.0)
	model.lean = lerp(model.lean, clamp(dx * 0.6, -1.0, 1.0), delta * 8.0)
	rotation.z = -model.lean * 0.08
	# vertical
	var g: Dictionary = world.ground_at(position.x, position.z, position.y)
	if on_ground:
		if g.kind == "ramp":
			position.y = g.y
			last_ramp_launch = true
		else:
			if last_ramp_launch:
				# salimos de la rampa: ¡a volar!
				last_ramp_launch = false
				_ollie(13.5)
				slowmo = 0.55
				if hud: hud.flash_text("BIG AIR!", Color(1, 0.85, 0.2))
			elif position.y > g.y + 0.05:
				# nos caemos de un techo de auto / borde
				on_ground = false
				air_time = 0.3
				vy = 0.0
			else:
				position.y = g.y
	if not on_ground:
		air_time += delta
		vy -= G * delta
		position.y += vy * delta
		if position.y <= g.y and vy <= 0.0:
			_land(g)
	# choques
	_check_collisions()
	# trucos
	_trick_update(delta)
	# animación
	if crouch_timer > 0: crouch_timer -= delta
	var target_crouch := 0.35
	if crouch_timer > 0: target_crouch = 0.9
	if not on_ground: target_crouch = 0.75 if vy > 0 else 0.55
	if g.kind == "ramp" and on_ground: target_crouch = 0.8
	model.crouch = lerp(model.crouch, target_crouch, delta * 10.0)
	model.air = not on_ground
	push_timer += delta
	if on_ground and speed < 24.0 and fmod(push_timer, 2.2) < 0.6:
		model.push_t = fmod(push_timer, 2.2) / 0.6
	else:
		model.push_t = -1.0
	model.animate(delta, speed)
	if hud: hud.update_stats(score, speed, distance)

func _trick_update(delta: float) -> void:
	var b: Node3D = model.board
	if trick == "":
		if on_ground:
			b.rotation = b.rotation.lerp(Vector3.ZERO, delta * 15.0)
			b.position = b.position.lerp(Vector3(0, 0.1, 0), delta * 15.0)
		else:
			# ollie: la tabla sube pegada a los pies
			b.position.y = lerp(b.position.y, 0.32, delta * 10.0)
			b.rotation.x = lerp(b.rotation.x, 0.0, delta * 8.0)
		return
	trick_t += delta
	var k: float = clamp(trick_t / trick_dur, 0.0, 1.0)
	var e := k * k * (3.0 - 2.0 * k)
	b.position.y = 0.38 + sin(k * PI) * 0.12
	match trick:
		"kickflip": b.rotation = Vector3(0, 0, e * TAU)
		"heelflip": b.rotation = Vector3(0, 0, -e * TAU)
		"shuvit": b.rotation = Vector3(0, e * TAU, 0)
		"varial": b.rotation = Vector3(0, e * PI, e * TAU)
		"tre": b.rotation = Vector3(0, e * TAU, e * TAU)
		"grab":
			b.rotation = Vector3(sin(k * PI) * 0.4, 0, 0)
			model.crouch = 1.0
	if k >= 1.0:
		b.rotation = Vector3.ZERO
		model.feet_free = false
		tricks_in_air.append(trick)
		var info: Dictionary = TRICKS[trick]
		if hud: hud.trick_text(info.name, info.pts)
		trick = ""

func _land(g: Dictionary) -> void:
	position.y = g.y
	vy = 0.0
	on_ground = true
	if trick != "":
		# cayó con la tabla girando: ¡caída!
		_crash("Caíste a mitad del truco")
		return
	if tricks_in_air.size() > 0:
		combo += 1
		var pts := 0
		for t in tricks_in_air: pts += TRICKS[t].pts
		pts = int(pts * (1.0 + combo * 0.25) * (1.0 + min(air_time, 2.0) * 0.5))
		score += pts
		if hud: hud.land_text(pts, combo)
	else:
		combo = 0 if air_time < 0.2 else combo
	tricks_in_air.clear()
	if cam: cam.shake(min(0.35, air_time * 0.2))
	if hud: hud.sfx("land")
	if g.kind == "car": score += 50

func _check_collisions() -> void:
	var px := position.x
	var py := position.y
	var pz := position.z
	for o in world.obstacles:
		if o.kind == "ramp": continue
		if pz < o.min.z - 0.3 or pz > o.max.z + 0.3: continue
		if px + 0.25 < o.min.x or px - 0.25 > o.max.x: continue
		if py + 1.3 < o.min.y: continue
		if py >= o.max.y - 0.35: continue   # va por arriba
		_crash("¡Chocaste!")
		return

func _crash(why: String) -> void:
	if dead: return
	dead = true
	running = false
	Engine.time_scale = 1.0
	slowmo = 0
	crash_t = 0.0
	crash_vel = Vector3(randf_range(-2, 2), 6.0, -speed * 0.35)
	crash_spin = Vector3(randf_range(4, 8), randf_range(-3, 3), randf_range(-6, 6))
	if cam: cam.shake(0.6)
	if hud:
		hud.sfx("crash")
		hud.on_crash(why, int(score), int(distance))
	emit_signal("crashed")

func _crash_update(delta: float) -> void:
	crash_t += delta
	if crash_t < 2.0:
		crash_vel.y -= G * delta
		model.position += crash_vel * delta
		if model.position.y + position.y < 0.2:
			model.position.y = 0.2 - position.y
			crash_vel.y = abs(crash_vel.y) * 0.3
			crash_vel *= 0.6
			crash_spin *= 0.6
		model.rotation += crash_spin * delta
		model.board.position += Vector3(0.5, 0, -6.0) * delta * max(0.0, 1.0 - crash_t)
