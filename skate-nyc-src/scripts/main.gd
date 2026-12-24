extends Node3D
## Skate NYC: arma la escena (luz, cielo, ciudad, skater, cámara, interfaz).

const World = preload("res://scripts/world.gd")
const Player = preload("res://scripts/player.gd")
const Hud = preload("res://scripts/hud.gd")
const ChaseCam = preload("res://scripts/chase_cam.gd")

var world: Node3D
var player: Node3D
var cam: Camera3D
var hud: CanvasLayer
var sun: DirectionalLight3D

func _ready() -> void:
	randomize()
	_make_environment()
	world = World.new()
	add_child(world)
	player = Player.new()
	player.world = world
	add_child(player)
	world.player = player
	cam = ChaseCam.new()
	cam.target = player
	add_child(cam)
	hud = Hud.new()
	hud.player = player
	add_child(hud)
	player.hud = hud
	player.cam = cam
	world.build_initial()

func _make_environment() -> void:
	var env := Environment.new()
	var sky := Sky.new()
	var sm := ProceduralSkyMaterial.new()
	sm.sky_top_color = Color(0.36, 0.55, 0.82)
	sm.sky_horizon_color = Color(0.86, 0.84, 0.80)
	sm.ground_bottom_color = Color(0.25, 0.24, 0.23)
	sm.ground_horizon_color = Color(0.80, 0.78, 0.74)
	sm.sun_angle_max = 20.0
	sm.sun_curve = 0.08
	sky.sky_material = sm
	env.background_mode = Environment.BG_SKY
	env.sky = sky
	env.ambient_light_source = Environment.AMBIENT_SOURCE_SKY
	env.ambient_light_sky_contribution = 0.75
	env.ambient_light_energy = 0.7
	env.tonemap_mode = Environment.TONE_MAPPER_ACES
	env.tonemap_exposure = 0.95
	env.tonemap_white = 6.0
	env.glow_enabled = true
	env.glow_intensity = 0.55
	env.glow_bloom = 0.08
	env.glow_hdr_threshold = 1.1
	env.fog_enabled = true
	env.fog_light_color = Color(0.72, 0.76, 0.82)
	env.fog_density = 0.0022
	env.fog_sky_affect = 0.15
	env.fog_aerial_perspective = 0.4
	env.adjustment_enabled = true
	env.adjustment_contrast = 1.08
	env.adjustment_saturation = 1.08
	var we := WorldEnvironment.new()
	we.environment = env
	add_child(we)
	sun = DirectionalLight3D.new()
	sun.light_color = Color(1.0, 0.93, 0.82)
	sun.light_energy = 2.0
	sun.shadow_enabled = true
	sun.shadow_bias = 0.04
	sun.directional_shadow_max_distance = 70.0
	sun.directional_shadow_mode = DirectionalLight3D.SHADOW_PARALLEL_2_SPLITS
	sun.rotation_degrees = Vector3(-38, -72, 0)
	add_child(sun)

func _process(_d: float) -> void:
	# la sombra del sol sigue al skater
	if player:
		sun.global_position = player.global_position

# ---- capturas automáticas para revisar (godot -- --shot=archivo.png --t=3 --trick)
func _enter_tree() -> void:
	var args := OS.get_cmdline_user_args()
	for a in args:
		if a.begins_with("--shot="):
			_shot(a.substr(7), args)

func _shot(path: String, args: PackedStringArray) -> void:
	var secs := 3.0
	for a in args:
		if a.begins_with("--t="): secs = float(a.substr(4))
	await get_tree().process_frame
	await get_tree().process_frame
	if not "--idle" in args:
		player.start()
		hud.on_start()
	if "--jump" in args:
		await get_tree().create_timer(secs - 0.45).timeout
		player._ollie(11.0)
		await get_tree().create_timer(0.12).timeout
		player._do_trick("kickflip")
		await get_tree().create_timer(0.2).timeout
	else:
		await get_tree().create_timer(secs).timeout
	var img := get_viewport().get_texture().get_image()
	img.save_png(path)
	get_tree().quit()
