init offset = -1

style default:
    color gui.text_color
    size gui.text_size

screen say(who, what):
    window:
        id "window"
        xalign 0.5
        xfill True
        yalign gui.textbox_yalign
        ysize gui.textbox_height
        background Solid("#0f1522dd")

        if who is not None:
            window:
                id "namebox"
                style "namebox"
                xpos gui.name_xpos
                ypos gui.name_ypos
                text who id "who" size gui.name_text_size color gui.accent_color

        text what id "what" xpos gui.dialogue_xpos ypos gui.dialogue_ypos xsize gui.dialogue_width

style namebox is empty
style say_label is default
style say_dialogue is default

screen choice(items):
    style_prefix "choice"
    vbox:
        xalign 0.5
        yalign 0.5
        spacing 24
        for i in items:
            textbutton i.caption action i.action:
                xsize gui.choice_button_width
                background Solid("#162033ee")
                hover_background Solid("#263b5eee")
                padding (36, 18)

screen nvl(dialogue, items=None):
    window:
        background Solid("#0c111ce0")
        xfill True
        yfill True
        padding (140, 80)
        vbox:
            spacing 24
            use nvl_dialogue(dialogue)
            for i in items:
                textbutton i.caption action i.action

screen nvl_dialogue(dialogue):
    for d in dialogue:
        window:
            id d.window_id
            background None
            vbox:
                if d.who is not None:
                    text d.who id d.who_id color gui.accent_color
                text d.what id d.what_id

define config.nvl_list_length = 6

screen bubble(who, what):
    style_prefix "bubble"
    window:
        id "window"
        if who is not None:
            window:
                id "namebox"
                style "bubble_namebox"
                text who id "who"
        text what id "what"

style bubble_window is empty
style bubble_namebox is empty
style bubble_who is default
style bubble_what is default

style bubble_window:
    xpadding 30
    top_padding 12
    bottom_padding 12

style bubble_namebox:
    xalign 0.5

style bubble_who:
    xalign 0.5
    textalign 0.5
    color "#1c2436"

style bubble_what:
    align (0.5, 0.5)
    text_align 0.5
    layout "subtitle"
    color "#141a26"

define bubble.frame = Frame("gui/bubble.png", 30, 30, 30, 48)
define bubble.thoughtframe = Frame("gui/thoughtbubble.png", 36, 36, 36, 36)
define bubble.properties = {
    "bottom_left" : {
        "window_background" : Transform(bubble.frame, xzoom=1, yzoom=1),
        "window_bottom_padding" : 28,
    },
    "bottom_right" : {
        "window_background" : Transform(bubble.frame, xzoom=-1, yzoom=1),
        "window_bottom_padding" : 28,
    },
    "top_left" : {
        "window_background" : Transform(bubble.frame, xzoom=1, yzoom=-1),
        "window_top_padding" : 28,
    },
    "top_right" : {
        "window_background" : Transform(bubble.frame, xzoom=-1, yzoom=-1),
        "window_top_padding" : 28,
    },
    "thought" : {
        "window_background" : bubble.thoughtframe,
    },
}

screen main_menu():
    tag menu
    add Solid("#0d121d")
    vbox:
        align (0.5, 0.5)
        spacing 22
        text config.name size 64 xalign 0.5 color gui.accent_color
        textbutton _("Start Showcase") action Start() xalign 0.5
        textbutton _("Quit") action Quit(confirm=False) xalign 0.5

screen confirm(message, yes_action, no_action):
    modal True
    zorder 200
    add Solid("#00000088")
    frame:
        align (0.5, 0.5)
        padding (48, 36)
        background Solid("#141c2c")
        vbox:
            spacing 24
            text _(message) xalign 0.5
            hbox:
                spacing 40
                xalign 0.5
                textbutton _("Yes") action yes_action
                textbutton _("No") action no_action
