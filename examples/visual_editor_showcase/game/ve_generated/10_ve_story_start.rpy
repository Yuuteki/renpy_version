label start:
    # @ve:node=label_start:n_bg
    scene bg_rooftop
    # @ve:node=label_start:n_hud
    show screen status_hud
    # @ve:node=label_start:n_eileen_show
    show eileen smile at ve_rooftop_enter
    # @ve:node=label_start:n_intro
    e "Welcome to the Ren'Py Visual Editor v1.0 showcase!"
    # @ve:node=label_start:n_audio_reverb
    $ renpy.music.set_audio_filter("music", renpy.audio.filter.Reverb(0.65), replace=True)
    # @ve:node=label_start:n_bubble
    $ bubble.tag_properties["eileen"] = { "area": (720, 140, 520, 180), "properties": "bottom_left" }
    $ if getattr(bubble, "db", None) is not None: python_dict.update(bubble.db["ve_bubble_label_start_n_bubble"], { "area": (720, 140, 520, 180), "properties": "bottom_left" })
    eb "Speech bubbles can be dragged and resized directly on the 16:9 stage!" id ve_bubble_label_start_n_bubble
    # @ve:node=label_start:n_lucy_show
    show lucy calm at right
    # @ve:node=label_start:n_multiple
    e "We can even speak at the exact same time with multiple=2." (multiple=2)
    l "Both dialogue lines render side by side in the editor preview too!" (multiple=2)
    # @ve:node=label_start:n_audio_clear
    $ renpy.music.set_audio_filter("music", None, replace=True)
    # @ve:node=label_start:n_nvl_1
    nvl clear
    n "NVL mode stacks prose across the screen while supporting clean nvl clear breaks."
    # @ve:node=label_start:n_nvl_2
    n "Persistent variables remember your progress even across fresh playthroughs."
    nvl clear
    # @ve:node=label_start:n_choice
    menu:
        "Mark showcase completed (persistent.*)":
            $ persistent.saw_showcase_ending = True
            e "Saved persistent.saw_showcase_ending = True!"
        "Replay rooftop scene":
            jump start
    # @ve:node=label_start:n_return
    hide screen status_hud
    return
