<?php

/******************************
* script control
******************************/

/**
 * Load admin CSS
 */
function waes_admin_load_css() {
	wp_enqueue_style( 'waes_styles', WAES_PLUGIN_URL . 'includes/css/style.css', array(), WAES_VERSION );
}
add_action( 'admin_enqueue_scripts', 'waes_admin_load_css' );

/**
 * Load admin scripts
 */
function waes_load_script( $hook ) {
	global $post;

	// Verify if we are in Product Post Type
	if ( isset( $post ) && $post->post_type === 'product' ) {
		// Register localization script for translations
		wp_register_script( 'waes_localisation', '', array(), WAES_VERSION, true );
		wp_enqueue_script( 'waes_localisation' );
		wp_localize_script( 'waes_localisation', 'objectL10n', array(
			'reference' => __( 'Referências correspondentes cadastradas', 'waes' )
		) );

		$params = array(
			'gifLoading' => WAES_PLUGIN_URL . 'includes/images/loading.gif',
			'ajaxurl'    => admin_url( 'admin-ajax.php' ),
			'nonce'      => wp_create_nonce( 'waes_nonce' )
		);

		// Verify if we are Adding or Editing a product
		if ( $hook === 'post-new.php' || $hook === 'post.php' ) {
			wp_register_script( 'waes_script', WAES_PLUGIN_URL . 'includes/js/waes-script.js', array( 'jquery' ), WAES_VERSION, true );
		}
		// If we are at the Product List add a different script
		else {
			wp_register_script( 'waes_script', WAES_PLUGIN_URL . 'includes/js/waes-quick-edit-script.js', array( 'jquery' ), WAES_VERSION, true );
		}
		wp_localize_script( 'waes_script', 'waesParams', $params );
		wp_enqueue_script( 'waes_script' );
	}
}
add_action( 'admin_enqueue_scripts', 'waes_load_script' );